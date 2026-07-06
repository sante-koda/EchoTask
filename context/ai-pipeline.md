# AI Pipeline — EchoTask

This document defines the full AI processing pipeline for EchoTask, a meeting-centric system that converts raw audio into structured organizational intelligence.

The pipeline combines:
- Speech-to-text (Whisper)
- Language understanding (Google Gemini)
- Structured validation (Django backend)
- Async execution (Celery workers)

---

## 1. Pipeline Overview

The AI pipeline transforms meeting audio into structured outputs through a staged processing flow:

```

Audio → Whisper → Transcript → Gemini → Structured Intelligence → Validation → Database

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

## 3.2 Speech-to-Text (Whisper)

### Tool
- OpenAI Whisper

### Process
- Audio file is loaded from filesystem
- Speech is converted into timestamped text
- Optional speaker segmentation applied

### Output
Structured transcript:

```json id="whisper-out"
[
  {
    "speaker": "Speaker 1",
    "start": 0.0,
    "end": 5.2,
    "text": "We need to finalize the report by Friday."
  }
]
````

### Stored In

* `TranscriptSegments` table

---

## 3.3 Transcript Structuring

### Process

* Raw transcript is cleaned and segmented
* Speaker labels normalized
* Noise and filler words optionally removed

### Output

* Clean structured transcript linked to meeting ID

---

## 3.4 AI Analysis (Gemini)

### Tool

* Google Gemini API

### Input

Structured transcript segments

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

## 3.5 Validation Layer (Critical Stage)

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

## 3.6 Persistence Layer

Validated outputs are stored:

* Tasks → `Tasks` table
* Decisions/Risks/Questions → `MeetingInsights`
* Transcript references → `TranscriptSegments`
* Summary → `MeetingInsights.summary`

---

## 4. Celery Worker Architecture

### Responsibilities

Workers handle:

* Audio transcription (Whisper execution)
* AI inference calls (Gemini API)
* Data transformation
* Validation execution
* Database writes
* Notification triggering

---

### Job Flow

````
Celery Task Triggered
    ↓
Load Audio File
    ↓
Whisper Transcription
    ↓
Store TranscriptSegments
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

### Whisper Failures
- Retry transcription (max 3 attempts)
- Mark meeting as `transcript_failed`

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

- Whisper converts speech → text
- Gemini converts text → structured intelligence
- Backend validates all outputs
- Celery orchestrates execution
- Database stores only verified results

This ensures reliability, traceability, and full control over AI-generated outputs.
```

---

