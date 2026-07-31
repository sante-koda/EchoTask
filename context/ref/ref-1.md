# Unit 16.1 — Large Audio Processing Refinement (Groq + Google Cloud Speech-to-Text)

## Goal

Refine the transcription pipeline so EchoTask can reliably process large meeting recordings without failing due to provider upload limits. The system should automatically choose the appropriate transcription strategy based on audio size while preserving the existing asynchronous processing architecture.

---

# Design

## Problem

The current implementation uploads the entire meeting audio directly to Groq Whisper.

Groq's Whisper API has a request payload limit (approximately 25 MB). Any recording larger than this returns:

```
HTTP 413
Request Entity Too Large
```

This prevents many real-world meetings (30–90 minutes) from being processed.

---

## Design Decision

EchoTask will support **two transcription providers**:

1. **Groq Whisper**

   * Default provider
   * Used for small and medium recordings
   * Very fast
   * Low cost

2. **Google Cloud Speech-to-Text**

   * Automatic fallback for large recordings
   * Supports long-running transcription
   * Designed for enterprise-scale meeting recordings
   * No manual user intervention

Provider selection must happen automatically inside the transcription service.

Users should never choose providers manually.

---

## Provider Selection Logic

```
Meeting Uploaded
        │
        ▼
Determine Audio Size
        │
        ├───────────────┐
        │               │
 <= 24 MB         > 24 MB
        │               │
        ▼               ▼
 Groq Whisper     Google Cloud STT
        │               │
        └───────┬───────┘
                ▼
        Unified Transcript
                ▼
      AI Insight Processing
```

Only one transcript format exists regardless of provider.

The rest of the pipeline remains unchanged.

---

# Implementation

---

## 1. Configuration

### New Environment Variables

```
TRANSCRIPTION_PROVIDER=auto

GROQ_API_KEY=...

GOOGLE_APPLICATION_CREDENTIALS=/path/service-account.json

GOOGLE_CLOUD_PROJECT=...

GOOGLE_STT_LOCATION=global

MAX_GROQ_FILE_MB=24
```

Default provider:

```
auto
```

meaning:

```
if file_size <= MAX_GROQ_FILE_MB

    use Groq

else

    use Google Cloud STT
```

---

## 2. Service Layer

Create a provider abstraction.

```
services/transcription/

    base.py

    groq_provider.py

    google_provider.py

    selector.py
```

### Base Interface

```
class BaseTranscriptionProvider:

    def transcribe(
        self,
        audio_path
    ) -> Transcript:
        ...
```

Every provider returns the exact same transcript object.

No provider-specific logic should leak outside this layer.

---

## 3. Provider Selection

Create:

```
services/transcription/selector.py
```

Responsibilities:

* inspect uploaded file size
* inspect settings
* choose provider
* log provider used
* call provider implementation

Example:

```
Meeting:
    board_meeting.mp3

Size:
    17 MB

↓

Groq
```

Example:

```
Meeting:
    weekly_allhands.mp4

Size:
    74 MB

↓

Google Cloud STT
```

---

## 4. Groq Provider

Continue using:

```
whisper-large-v3
```

Responsibilities:

* upload file
* receive transcript
* normalize timestamps
* return transcript object

Error handling:

Retry only for:

* HTTP 429
* HTTP 500
* HTTP 503

Immediately fail for:

```
401

403

413

422
```

413 should never occur because provider selection prevents oversized uploads.

---

## 5. Google Cloud STT Provider

Use:

```
Speech-to-Text V2
```

Implementation:

* upload local audio
* start long-running recognition
* poll operation
* collect transcript
* normalize transcript
* return standard transcript object

Supported formats:

* mp3
* wav
* m4a
* mp4
* webm

Enable:

* automatic punctuation
* spoken punctuation
* word timestamps
* speaker diarization (when supported)

---

## 6. Unified Transcript Model

Both providers must return:

```
Transcript

id

text

segments

speaker

start_time

end_time

confidence

language
```

Downstream services must never know which provider created the transcript.

---

## 7. AI Insight Layer

No changes.

Pipeline remains:

```
Audio

↓

Transcription

↓

Transcript

↓

Insight Provider

↓

Tasks

↓

Decisions

↓

Risks

↓

Questions
```

The AI Insight Layer receives identical transcript objects regardless of transcription provider.

---

## 8. Celery Workflow

Current:

```
Upload

↓

Groq

↓

AI
```

New:

```
Upload

↓

Select Provider

↓

Groq
or
Google STT

↓

Transcript

↓

Insight Provider

↓

Database
```

No changes required for later pipeline stages.

---

## 9. Logging

Log provider selection.

Example:

```
INFO

Selected transcription provider:

groq
```

```
INFO

Selected transcription provider:

google_cloud_stt
```

Also log:

```
audio size

provider

duration

processing time
```

---

## 10. Error Handling

### Groq Failure

If provider selection chose Groq and transcription fails with a retryable error:

* retry according to Celery policy

If non-retryable:

```
FAILED
```

record error.

---

### Google Failure

Retry:

```
429

500

503
```

Permanent failures:

```
permission denied

authentication failed

invalid service account

unsupported encoding
```

---

## 11. Frontend

No UI changes.

Users continue to see:

```
Uploading

↓

Queued

↓

Transcribing

↓

AI Analysis

↓

Completed
```

The transcription provider remains transparent.

---

## 12. Performance Expectations

| File Size         | Provider   | Expected Behaviour                     |
| ----------------- | ---------- | -------------------------------------- |
| <10 MB            | Groq       | Very fast                              |
| 10–24 MB          | Groq       | Fast                                   |
| >24 MB            | Google STT | Longer processing but reliable         |
| 1–2 hour meetings | Google STT | Supported via long-running recognition |

---

# Dependencies (Install with `uv`)

```bash
# Google Cloud Speech-to-Text
uv add google-cloud-speech

# Google authentication libraries
uv add google-auth
uv add google-api-core

# Groq client (if not already installed)
uv add groq

# Audio metadata (recommended)
uv add mutagen

# FFmpeg Python wrapper (optional, if future preprocessing is added)
uv add ffmpeg-python
```

> **System dependency (not installed with `uv`):** Install **FFmpeg** on the host operating system and ensure the `ffmpeg` executable is available on the system `PATH`. This is recommended for future audio normalization, transcoding, and chunking workflows.

---

# Verification Checklist

## Provider Selection

* [ ] Files ≤24 MB are transcribed with Groq.
* [ ] Files >24 MB are automatically routed to Google Cloud STT.
* [ ] Provider selection requires no user input.
* [ ] The selected provider is logged for every transcription job.

## Transcription

* [ ] Groq successfully transcribes supported small and medium recordings.
* [ ] Google Cloud STT successfully transcribes large recordings.
* [ ] Transcript timestamps are preserved.
* [ ] Word confidence scores are captured where available.
* [ ] Speaker diarization is enabled when supported.

## AI Pipeline

* [ ] AI insight processing receives the same transcript format regardless of provider.
* [ ] Tasks, decisions, risks, questions, summaries, and deadlines are generated successfully.
* [ ] Existing AI pipeline requires no provider-specific changes.

## Error Handling

* [ ] Retryable API errors trigger Celery retries.
* [ ] Non-retryable errors are stored with clear diagnostic messages.
* [ ] Oversized files no longer generate HTTP 413 errors from Groq because they are routed to Google Cloud STT.

## Performance

* [ ] 5–20 MB recordings complete using Groq.
* [ ] 30–100+ MB recordings complete using Google Cloud STT.
* [ ] End-to-end processing status updates correctly in the UI.
* [ ] Completed transcripts render correctly on the frontend.
* [ ] The remainder of the processing pipeline (AI insights, persistence, notifications) operates identically regardless of the transcription provider.
