# Unit — Local Whisper Fallback Transcription Implementation

Read `context/AGENTS.md` before starting

## Objective

Implement a local transcription fallback system for EchoTask.

The primary transcription provider remains AssemblyAI.

If AssemblyAI transcription fails due to:
- API errors
- timeout
- rate limits
- connection failures
- unsupported files
- service unavailable

the system must automatically switch to a local Whisper transcription engine.

The fallback must be lightweight enough to run on:
- development machine:
  - 8GB RAM
  - 20GB available storage

- production deployment:
  - university Linux servers


---

# Architecture Change

Current:

Audio
 |
AssemblyAI
 |
Transcript
 |
AI Insight


New:

Audio
 |
Transcription Service Layer
 |
 +---- AssemblyAI Provider (Primary)
 |
 +---- Local Whisper Provider (Fallback)
 |
Transcript
 |
AI Insight Pipeline


The application must not directly call AssemblyAI from Celery tasks.

All transcription providers must be accessed through:

services/transcription/


Example:

services/
 └── transcription/
      ├── base.py
      ├── assemblyai_provider.py
      ├── whisper_provider.py
      └── manager.py


---

# Implementation Requirements


## 1. Install Local Whisper Engine

Use:

faster-whisper


Install using uv:

uv add faster-whisper


Do NOT use:
- Ollama for transcription
- Google Speech-to-Text
- OpenAI Whisper API


Use local inference.


---

# 2. Whisper Model Selection

Use the smallest practical production model.

Default:

```

base.en

```


Reason:

- low RAM usage
- acceptable accuracy
- CPU compatible
- deployable on university hardware


The model must be configurable:

.env

```

WHISPER_MODEL_SIZE=base.en
WHISPER_DEVICE=cpu
WHISPER_COMPUTE_TYPE=int8

````


---

# 3. Provider Interface

Create a common interface:

Example:


```python
class TranscriptionProvider:

    def transcribe(self, audio_path):
        pass
````

Both providers must implement it:

AssemblyAI:

```python
AssemblyAIProvider
```

Local:

```python
WhisperProvider
```

---

# 4. Provider Manager

Create:

```
TranscriptionManager
```

Responsibilities:

1. Attempt AssemblyAI first

2. Monitor failures

3. Automatically fallback:

Example:

```python
try:
    transcript = assembly_provider.transcribe(audio)
except Exception:
    transcript = whisper_provider.transcribe(audio)
```

Log:

```
Primary transcription failed.
Switching to local Whisper fallback.
```

---

# 5. Chunk Large Audio Files

Implement audio chunking.

Reason:

Large meeting files can exceed API limits.

Before transcription:

```
Audio
 |
Check duration/file size
 |
If large:
      split into chunks
 |
Transcribe chunks
 |
Combine transcript
```

Requirements:

* support long meetings
* preserve timestamps
* maintain transcript ordering

Use:

ffmpeg

Install:

uv add ffmpeg-python

---

# 6. Celery Integration

Update transcription worker.

Current:

```
Celery Task
 |
AssemblyAI
 |
Save transcript
```

Change:

```
Celery Task
 |
TranscriptionManager
 |
AssemblyAI
 |
Fallback Whisper
 |
Validation
 |
Save transcript
```

Do not duplicate transcription logic inside Celery.

---

# 7. Environment Cleanup

Remove:

```
GOOGLE_APPLICATION_CREDENTIALS
GOOGLE_CLOUD_PROJECT
GOOGLE_STT_LOCATION
GOOGLE_STT_BUCKET
```

Remove:

* Google Speech-to-Text code
* dependencies
* services
* configuration

Ensure no unused Google transcription references remain.

---

# 8. AI Insight Pipeline Verification

After transcription is fixed, test the full pipeline:

Test:

```
Audio Upload
      |
Celery Queue
      |
Transcription
      |
Transcript Stored
      |
Gemini/OpenAI Insight Processing
      |
Tasks Generated
      |
Database Storage
      |
Frontend Rendering
```

Verify:

* transcript appears on frontend
* meeting status updates correctly
* AI insight generation receives transcript
* tasks are extracted
* decisions appear
* notifications trigger

---

# 9. Deployment Considerations

Prepare for production deployment.

Document:

Required server packages:

```
ffmpeg
python3
```

Model storage:

```
/models/whisper/
```

The model should download once and be reused.

Do not download the model for every transcription.

---

# 10. Testing Requirements

Create automated tests for:

## Provider fallback test

Simulate:

AssemblyAI failure

Expected:

```
Whisper fallback executes successfully
```

## Small audio test

Upload:

5 minute meeting

Expected:

* transcription succeeds

## Large audio test

Upload:

30-60 minute meeting

Expected:

* audio chunks created
* chunks processed
* transcript merged correctly

## Full pipeline test

Verify:

Audio
→ Transcript
→ AI Insights
→ Tasks
→ Frontend

---

# Completion Criteria

The implementation is complete when:

✅ AssemblyAI remains primary provider

✅ Local Whisper automatically handles failures

✅ Large files are chunked correctly

✅ No Google Speech-to-Text code remains

✅ Transcription works without external API dependency

✅ Celery worker completes transcription jobs

✅ AI insight generation receives transcripts

✅ Frontend displays transcript and generated insights

✅ System works on 8GB RAM development machine

✅ Deployment documentation updated

```

One additional recommendation: for deployment, keep the **Whisper fallback as a separate Celery worker queue**. Your normal workers handle API calls, while a dedicated `transcription_worker` handles local Whisper. This prevents a heavy local transcription job from blocking notifications, AI analysis, or normal background tasks.
```
