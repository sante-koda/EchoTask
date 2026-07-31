# AI Pipeline — EchoTask

This document defines the full AI processing pipeline for EchoTask, a meeting-centric system that converts raw audio into structured organizational intelligence.

The pipeline combines:
- Speech-to-text (AssemblyAI API)
- Language understanding (Google Gemini)
- Structured validation (Django backend)
- Async execution (Celery workers)

---

## 1. Pipeline Overview

The AI pipeline transforms meeting audio into structured outputs through a staged processing flow:

```

Audio Upload → Storage → Celery Queue → AssemblyAI → AI Analysis → Transcript Validation → persistence

````

Each stage is deterministic, traceable, and asynchronous.

---

## 2. Core Design Principles

- AI never writes directly to the database
- All AI outputs must be validated before persistence
- Every output must be traceable to a transcript segment
- Processing is asynchronous via Celery
- AI is used for transformation, not decision authority
- Structured JSON is the only accepted AI output format

---

## 3. Pipeline Stages

---

## 3.1 Audio Ingestion

### Input
- Audio file uploaded from frontend

### Process
- File saved to server filesystem
- Meeting record created in PostgreSQL
- Celery job triggered

### Output
- File path stored in database
- Job queued for transcription

---

## 3.2 Audio Pre-processing

### Input
- Raw uploaded audio file from filesystem

### Process
- FFmpeg normalization (16kHz mono PCM WAV)
- Temporary processing file created
- Original audio never modified

### Output
- Normalized WAV ready for transcription
- Temporary file deleted after processing

---

## 3.3 Speech-to-Text (TranscriptionManager with AssemblyAI Primary + Whisper Fallback)

### Tool
- AssemblyAI Speech-to-Text API (primary)
- Local Whisper via faster-whisper (fallback)

### Model Configuration
- AssemblyAI: Speaker diarization enabled by default, configured via `ASSEMBLYAI_API_KEY`
- Whisper fallback: Model `base.en` (configurable), runs on CPU with int8 quantization, configured via `WHISPER_MODEL_SIZE`, `WHISPER_DEVICE`, `WHISPER_COMPUTE_TYPE`

### Process
- All transcription goes through `TranscriptionManager`
- Audio is sent to AssemblyAI API first
- If AssemblyAI fails (API error, timeout, rate limit, connection failure, service unavailable), the system automatically falls back to local Whisper inference
- If audio duration exceeds `CHUNK_DURATION_MINUTES` (default 30 min), audio is automatically chunked before transcription
- Each chunk is transcribed separately and merged with offset timestamps into a single result
- Chunking and provider fallback are invisible to the rest of the pipeline

### Output
Structured transcript:

```json id="whisper-out"
[
  {
    "speaker": "Speaker Unknown",
    "start": 0.0,
    "end": 5.2,
    "text": "We need to finalize the report by Friday."
  }
]
```

### Stored In

* `Transcript` table (metadata)
* `TranscriptSegments` table (segments)
* Raw JSON at `{MEDIA_ROOT}/transcriptions/raw/{meeting_id}/raw_transcription_output.json`

### Retry Policy

- Maximum retries: 3
- Strategy: Exponential backoff
- Delays: 30s → 60s → 120s
- After each retry attempt, TranscriptionManager falls back to local Whisper for the current chunk
- After final failure: status = FAILED, error message stored
- Individual chunk failures: only the failed chunk is retried, not the entire meeting

---

## 3.4 Transcript Structuring

### Process

* Raw transcript is cleaned and segmented
* Speaker labels normalized
* Noise and filler words optionally removed
* If audio was chunked, segments from all chunks are merged with correct timestamp offsets

### Output

* Clean structured transcript linked to meeting ID

---

## 3.5 AI Analysis (Gemini)

### Tool

* Google Gemini API

### Input

Structured transcript segments (consumed from the TranscriptSegment table)

```
TranscriptSegment
↓
Gemini Analysis
↓
Task Extraction
↓
Decision Extraction
```

Each segment provides the timestamp range, spoken text, and speaker label that Gemini uses to extract structured intelligence.

### Prompt Responsibilities

Gemini is instructed to extract:

* Tasks
* Decisions
* Risks
* Questions
* Deadlines
* Follow-ups
* Summary

---

### Output Format (STRICT)

```json id="gemini-out"
{
  "summary": "Meeting discussed project deadlines and backend architecture.",
  "tasks": [
    {
      "title": "Finalize backend API design",
      "owner": "User A",
      "deadline": "2026-07-10",
      "confidence": 0.92,
      "source_segment_id": "seg_12"
    }
  ],
  "decisions": [
    "Use Django for backend implementation"
  ],
  "risks": [
    "Potential delay in AI integration testing"
  ],
  "questions": [
    "Should authentication be JWT or session-based?"
  ]
}
```

---

## 3.6 Validation Layer (Critical Stage)

Before saving AI output:

### Validation Rules

* All tasks must have a title
* Each task must reference a transcript segment
* Confidence score must be between 0.0 and 1.0
* Invalid or missing fields are rejected
* No raw Gemini output is stored directly

### Process

* Backend validates JSON structure
* Cleans invalid entries
* Maps results to database schema

---

## 3.7 Persistence Layer

Validated outputs are stored:

* Tasks → `Tasks` table
* Decisions/Risks/Questions → `MeetingInsights`
* Transcript references → `TranscriptSegments`
* Summary → `MeetingInsights.summary`

---

## 4. Celery Worker Architecture

### Responsibilities

Workers handle:

* Audio retrieval
* Audio preprocessing (normalization, format conversion)
* Audio transcription (faster-whisper execution)
* Transcript generation
* Segment creation
* Validation
* Persistence
* Retry handling
* AI inference calls (Gemini API)
* Data transformation
* Validation execution
* Database writes
* Notification triggering

Workers must NOT:

* Contain frontend logic
* Bypass Django ORM rules
* Write directly to unrelated services

---

### Job Flow

````
Celery Task Triggered
    ↓
Load Audio File
    ↓
Audio Normalization & Chunking (FFmpeg, if needed)
    ↓
    TranscriptionManager
    │
    ├── AssemblyAI Provider (Primary)
    │   ↓ (on failure)
    └── Whisper Provider (Fallback)
    ↓
    Merge Transcript (if chunked)
    ↓
Save Raw JSON Output
    ↓
Create Transcript Record
    ↓
Store TranscriptSegments
    ↓
Set AI_PENDING
    ↓
Send Transcript to Gemini
    ↓
Receive Structured Output
    ↓
Validate Output
    ↓
Persist to Database
    ↓
Send Notifications
``` id="celery-flow"

---

## 5. AI Constraints

### Hard Rules

- AI cannot directly modify database
- AI must output structured JSON only
- No free-text persistence from AI allowed
- Every task must link to a transcript segment
- AI is stateless (no memory between requests)

---

## 6. Error Handling

### Transcription Failures
- Retry transcription (max 3 attempts with exponential backoff: 30s, 60s, 120s)
- For chunked audio: only the failed chunk is retried, not the entire meeting
- Mark meeting as FAILED
- Store error message in processing_error field

### Gemini Failures
- Retry API call with exponential backoff
- If persistent failure → mark meeting as `processing_failed`

### Validation Failures
- Reject invalid AI output
- Log full error context
- Do not persist partial data

---

## 7. Performance Considerations

- Large audio files are processed asynchronously
- Transcript chunking used for long meetings
- Gemini requests are batched per meeting
- Redis used to track job state
- Celery workers can scale horizontally (on university server limits)

---

## 8. Traceability Model

Every AI output must be traceable:

````

Task → TranscriptSegment → Meeting → Audio File

```id="trace-1"

This ensures full auditability of AI decisions.

---

## 9. Summary

The EchoTask AI pipeline is designed as a strict multi-stage transformation system:

- AssemblyAI converts speech → text (with local Whisper as automatic fallback)
- Gemini converts text → structured intelligence
- Backend validates all outputs
- Celery orchestrates execution
- Database stores only verified results

This ensures reliability, traceability, and full control over AI-generated outputs.
```

---

