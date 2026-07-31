# Unit 16 — Cloud AI Provider Abstraction

Read `context/AGENTS.md` before starting

## Goal

Replace the local Whisper transcription pipeline with a cloud-based transcription service using the Groq Whisper API and introduce a provider-based AI insight architecture that supports both Google Gemini and OpenAI. The system must automatically fail over to the secondary insight provider if the primary provider encounters an error, ensuring reliable AI processing without changing the rest of the application.

---

# Design

## Architectural Philosophy

EchoTask must no longer depend on a single AI vendor.

Instead, every AI capability is accessed through a provider abstraction.

The application never communicates directly with:

* Groq
* Gemini
* OpenAI

Instead it communicates with internal service interfaces.

```
Upload Audio
        │
        ▼
Transcription Service
        │
        ▼
Groq Whisper Provider
        │
        ▼
Transcript
        │
        ▼
Insight Service
        │
        ├───────────────┐
        ▼               ▼
Gemini Provider   OpenAI Provider
        │               │
        └──────┬────────┘
               ▼
Validated Insights
               │
               ▼
Database
```

No application component outside the services layer should know which provider generated the output.

---

## Design Decisions

### Transcription

The local Faster-Whisper/OpenAI Whisper runtime is removed from the production processing pipeline.

All transcription requests are sent to the Groq Whisper API.

Reasons:

* eliminates local CPU bottlenecks
* eliminates RAM exhaustion
* removes model downloads
* consistent transcription quality
* easier production deployment

---

### AI Insights

Insight generation becomes provider-agnostic.

Supported providers:

* Google Gemini
* OpenAI

Only one provider is considered primary at any time.

If the primary provider fails because of:

* quota exhaustion
* rate limiting
* temporary outage
* timeout
* network error
* recoverable API errors

the system automatically retries using the secondary provider.

The user should not notice the provider switch.

---

### Failover Rules

Example:

```
Gemini
    │
    ▼
Success?
    │
 ┌──┴──┐
 │     │
Yes    No
 │     │
 ▼     ▼
Done  OpenAI
          │
          ▼
      Success?
      │     │
     Yes    No
      │      │
      ▼      ▼
    Store   Failed
```

Only if both providers fail should the meeting processing status become:

```
FAILED
```

---

### Provider Configuration

Provider selection must be configurable.

Example:

```
PRIMARY_INSIGHT_PROVIDER=gemini
SECONDARY_INSIGHT_PROVIDER=openai

TRANSCRIPTION_PROVIDER=groq
```

No code changes should be required to switch providers.

---

### Service Boundaries

The rest of the application must only communicate with:

```
services/

    transcription/

        base.py

        groq_provider.py

        factory.py

    insights/

        base.py

        gemini_provider.py

        openai_provider.py

        factory.py

        failover.py
```

Views, Celery workers and Django apps must never import provider implementations directly.

---

# Implementation

## 1. Remove Local Whisper Dependency

Remove all runtime dependence on:

* Faster-Whisper
* Local Whisper models
* Model downloads
* Local model cache management

The transcription pipeline becomes cloud-only.

The project should no longer allocate memory for local speech models.

---

## 2. Implement Transcription Provider Interface

Create an abstract transcription interface.

Responsibilities:

* validate audio file
* send audio to provider
* receive transcript
* normalize timestamps
* normalize speaker information (when available)
* return unified transcription object

Future providers should be pluggable.

Current implementation:

```
GroqWhisperProvider
```

---

## 3. Implement Groq Whisper Provider

Responsibilities:

* authenticate using Groq API key
* upload meeting audio
* receive transcript
* map response into internal schema
* return transcript to processing pipeline

Errors must be normalized into application exceptions.

---

## 4. Implement Insight Provider Interface

Create a common interface for AI analysis.

Every provider returns the same structure.

```
Meeting Insight

Summary

Tasks

Decisions

Risks

Questions

Deadlines

Confidence
```

No provider-specific response format may leave the services layer.

---

## 5. Implement Gemini Provider

Responsibilities:

* authenticate
* send transcript
* parse structured JSON
* validate schema
* return standardized insight object

---

## 6. Implement OpenAI Provider

Responsibilities:

* authenticate
* send transcript
* request structured JSON
* validate schema
* return standardized insight object

The output schema must exactly match Gemini.

---

## 7. Implement Automatic Failover

The failover service coordinates provider selection.

Processing flow:

```
Use Primary Provider

↓

Success?

↓

Yes → return result

↓

No

↓

Log failure

↓

Use Secondary Provider

↓

Success?

↓

Yes → return result

↓

No

↓

Raise AIProcessingException
```

Retry only once per provider.

No infinite retry loops.

---

## 8. Configuration Management

Add environment variables:

```
GROQ_API_KEY=

OPENAI_API_KEY=

GEMINI_API_KEY=

TRANSCRIPTION_PROVIDER=groq

PRIMARY_INSIGHT_PROVIDER=gemini

SECONDARY_INSIGHT_PROVIDER=openai
```

Providers must validate required configuration at startup.

Missing credentials should generate clear startup errors.

---

## 9. Celery Pipeline Updates

The processing workflow becomes:

```
Upload Audio

↓

Queue Processing

↓

Groq Whisper

↓

Transcript Saved

↓

Primary Insight Provider

↓

If Failure

↓

Secondary Insight Provider

↓

Validation

↓

Database

↓

Notifications
```

Meeting status values remain unchanged.

---

## 10. Logging

Every provider interaction must produce structured logs.

Example events:

* transcription started
* transcription completed
* transcription failed
* primary insight provider selected
* provider failed
* failover activated
* secondary provider selected
* insight completed
* final processing failed

API keys or sensitive payloads must never appear in logs.

---

## 11. Error Handling

Differentiate between:

Recoverable

* timeout
* quota exceeded
* rate limited
* temporary service unavailable
* connection failure

Non-recoverable

* invalid prompt
* invalid transcript
* malformed response
* validation failure
* unsupported model

Only recoverable failures trigger failover.

---

## 12. Performance Requirements

Target performance:

Transcription

* ≤ 60 seconds for a 30-minute meeting (network-dependent)

Insight Generation

* ≤ 30 seconds

Failover

* ≤ 5 seconds additional latency before retry

---

## Dependencies

### Backend

Install:

```bash
poetry add groq
poetry add openai
poetry add google-genai
poetry add tenacity
```

`tenacity` is recommended for robust retry logic with exponential backoff.

Remove local Whisper runtime dependencies if they are no longer used.

---

## Verification Checklist

### Transcription

* [ ] Audio uploads successfully reach Groq Whisper.
* [ ] Transcript is returned and stored in the database.
* [ ] Transcript renders correctly in the frontend.
* [ ] Large audio files process without exhausting local memory.
* [ ] Local Whisper is no longer invoked.

### AI Insights

* [ ] Gemini generates valid structured meeting insights.
* [ ] OpenAI generates the same normalized schema.
* [ ] Both providers produce compatible outputs.
* [ ] Validation rejects malformed responses before persistence.

### Failover

* [ ] Primary provider is used by default.
* [ ] Quota exhaustion on the primary provider triggers automatic failover.
* [ ] Rate limiting triggers automatic failover.
* [ ] Timeout triggers automatic failover.
* [ ] If the secondary provider succeeds, processing completes successfully.
* [ ] If both providers fail, the meeting is marked `FAILED` with a clear error message.

### Configuration

* [ ] Switching providers requires only environment variable changes.
* [ ] Missing API keys produce clear startup validation errors.
* [ ] Provider-specific logic remains confined to the `services` layer.

### System Integrity

* [ ] Celery workers complete processing without local memory exhaustion.
* [ ] The transcript → insight → validation → database pipeline remains unchanged from the perspective of the rest of the application.
* [ ] Existing frontend pages continue to function without modification.
* [ ] Structured logging captures provider selection, failover events, and processing outcomes without exposing sensitive credentials.

