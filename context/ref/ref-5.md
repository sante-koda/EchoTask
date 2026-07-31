# Unit — AI Insight Provider Layer Refactor (Groq → Gemini → Ollama)

Read `context/AGENTS.md` before starting

## Objective

Refactor **only the AI Insight pipeline** into a provider-based architecture with automatic failover.

**Do not modify the transcription pipeline.**

The existing transcription architecture must remain exactly as it is:

Audio Upload
↓
AssemblyAI (Primary)
↓
Faster-Whisper (Fallback)
↓
Transcript Stored

This unit begins **after a transcript has already been successfully stored in the database.**

The goal is to make the AI insight system highly available by introducing multiple interchangeable providers while keeping the rest of the application completely provider-agnostic.

---

# Scope

This unit ONLY affects:

- AI Insight generation
- Meeting summarization
- Task extraction
- Decision extraction
- Risk extraction
- Question extraction
- Follow-up extraction

This unit MUST NOT modify:

- Audio upload
- AssemblyAI
- Faster-Whisper
- Transcription services
- Chunking
- Celery transcription workers

Treat transcription as a completed subsystem.

---

# Existing Pipeline (Do Not Change)

```
Audio
    │
    ▼
AssemblyAI
    │
    ├── success
    │
    ▼
Transcript
    │
    └── failure
            │
            ▼
    Faster Whisper
            │
            ▼
Transcript Stored
```

Everything above remains untouched.

---

# New AI Insight Pipeline

Replace the current implementation with:

```
Transcript Stored
        │
        ▼
AI Insight Manager
        │
        ├── Groq Provider (Primary)
        │
        ├── Gemini Provider (Secondary)
        │
        └── Ollama Provider (Final Fallback)
                │
                ▼
Validated Meeting Intelligence
                │
                ▼
Database
                │
                ▼
Frontend
```

No other part of EchoTask should know which provider generated the insights.

---

# Directory Structure

Refactor the AI code into:

```
services/
    ai/
        manager.py
        exceptions.py

        providers/
            base.py
            groq_provider.py
            gemini_provider.py
            ollama_provider.py

        prompts/
            meeting_analysis.py

        parsers/
            json_parser.py

        validators/
            insight_validator.py
```

Move all provider-specific logic into this module.

---

# Provider Interface

Create an abstract provider interface.

Example:

```python
class AIInsightProvider:

    def analyze_transcript(
        self,
        transcript: str,
        meeting
    ):
        pass
```

Every provider must implement exactly this interface.

No duplicated business logic.

---

# Provider Priority

Implement provider priority:

1.

Groq

↓

2.

Gemini

↓

3.

Ollama

The manager must automatically continue to the next provider if one fails.

---

# Failure Conditions

Automatically fail over when a provider returns:

- timeout

- quota exceeded

- rate limited

- authentication failure

- malformed JSON

- connection error

- server error

- unavailable model

- invalid response

Do not stop processing until every configured provider has failed.

---

# Groq Provider

Create:

```
GroqInsightProvider
```

Responsibilities:

- authenticate
- send transcript
- receive structured JSON
- parse response
- return validated data

Configuration:

```
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile
```

Groq is the default provider.

---

# Gemini Provider

Refactor the existing Gemini implementation.

Do not duplicate code.

Configuration:

```
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

Gemini acts only as fallback.

---

# Ollama Provider

Create:

```
OllamaInsightProvider
```

Responsibilities:

- local inference
- same prompt
- same JSON structure

Configuration:

```
OLLAMA_BASE_URL=http://localhost:11434

OLLAMA_MODEL=phi3:mini
```

If Ollama is unavailable:

Return provider failure.

Do not crash the worker.

---

# Insight Manager

Create:

```
InsightManager
```

Responsibilities:

- choose provider
- execute provider
- validate response
- retry when appropriate
- automatically fail over
- return structured meeting intelligence

The rest of EchoTask must only call:

```
InsightManager.generate()
```

Never call providers directly outside the manager.

---

# Prompt Standardization

Create one canonical meeting analysis prompt.

Location:

```
services/ai/prompts/meeting_analysis.py
```

Every provider must use this exact prompt.

Prompt requirements:

Generate ONLY JSON.

No markdown.

No explanations.

No conversational text.

Required schema:

```json
{
  "summary": "",
  "tasks": [],
  "decisions": [],
  "risks": [],
  "questions": [],
  "follow_ups": []
}
```

---

# Response Validation

Validate every provider response using Pydantic.

Reject:

- malformed JSON

- missing required fields

- wrong data types

- invalid task structure

- missing transcript references

Nothing should be written to PostgreSQL before validation succeeds.

---

# JSON Repair

If a provider returns malformed JSON:

Attempt one repair pass.

If repair succeeds:

Continue.

If repair fails:

Treat the provider as failed.

Move to the next provider.

---

# Celery Integration

Do not change transcription workers.

Only modify the AI Insight Celery task.

Current:

```
Transcript

↓

Gemini

↓

Save
```

Replace with:

```
Transcript

↓

InsightManager

↓

Provider

↓

Validation

↓

Save
```

The Celery worker must never know which provider executed.

---

# Logging

Add structured logging.

Examples:

```
INFO Transcript ready

INFO Using Groq provider

WARNING Groq quota exceeded

INFO Falling back to Gemini

WARNING Gemini unavailable

INFO Falling back to Ollama

INFO Ollama succeeded

INFO AI insight generation completed

INFO Meeting insights saved
```

Logs should make provider selection obvious.

---

# Environment Variables

Ensure:

```
GROQ_API_KEY=

GROQ_MODEL=llama-3.3-70b-versatile

GEMINI_API_KEY=

GEMINI_MODEL=gemini-2.5-flash

OLLAMA_BASE_URL=http://localhost:11434

OLLAMA_MODEL=phi3:mini
```

Never hardcode secrets.

---

# Automated Tests

Create tests covering:

### Provider Tests

✓ Groq success

✓ Groq timeout

✓ Groq quota exceeded

✓ Groq malformed JSON

✓ Gemini success

✓ Gemini authentication failure

✓ Ollama success

✓ Ollama unavailable

### Failover Tests

✓ Groq → Gemini

✓ Groq → Ollama

✓ Groq → Gemini → Ollama

✓ All providers fail gracefully

### Validation Tests

✓ Invalid JSON rejected

✓ Missing fields rejected

✓ Invalid task rejected

✓ Transcript references preserved

### Database Tests

✓ Summary saved

✓ Tasks saved

✓ Decisions saved

✓ Risks saved

✓ Questions saved

✓ Follow-ups saved

---

# End-to-End Pipeline Test

Run the complete workflow.

```
Audio Upload

↓

AssemblyAI

↓

(if needed)

↓

Faster Whisper

↓

Transcript Stored

↓

Insight Manager

↓

Groq

↓

(if needed)

↓

Gemini

↓

(if needed)

↓

Ollama

↓

Validated Insights

↓

Database

↓

Frontend
```

Verify:

✅ Transcription still works exactly as before

✅ AI Insight begins only after transcript exists

✅ Groq is used by default

✅ Gemini is used automatically if Groq fails

✅ Ollama is used automatically if Groq and Gemini fail

✅ Tasks are generated correctly

✅ Decisions are generated correctly

✅ Risks are generated correctly

✅ Questions are generated correctly

✅ Follow-ups are generated correctly

✅ Transcript references are preserved

✅ Frontend displays all generated insights

✅ No transcription functionality was modified

---

# Code Quality Requirements

Ensure:

- SOLID architecture
- Provider abstraction
- No duplicated code
- Thin Celery tasks
- Strong typing
- Comprehensive logging
- Centralized exception handling
- Clean separation of concerns
- Full Pydantic validation
- Provider-independent business logic

---

# Completion Criteria

The implementation is complete only when:

✅ The transcription pipeline remains unchanged (AssemblyAI → Faster-Whisper).

✅ AI insight generation is completely provider-agnostic.

✅ Groq is the primary AI insight provider.

✅ Gemini automatically takes over if Groq fails.

✅ Ollama automatically takes over if both cloud providers fail.

✅ Every provider uses the same prompt and returns the same validated schema.

✅ No invalid AI output is persisted.

✅ Existing frontend functionality continues to work without modification.

✅ All automated tests pass.

✅ A full end-to-end pipeline test confirms that the entire workflow—from audio upload through transcription, AI insight generation, database persistence, and frontend rendering—works successfully with automatic provider failover.