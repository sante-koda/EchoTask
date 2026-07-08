# unit-06-whisper-transcription-pipeline-part-1.md

Read `context/AGENTS.md` before starting

## Goal

Implement the asynchronous speech-to-text pipeline that converts uploaded meeting audio from Unit 5 into structured timestamped transcripts using faster-whisper running inside Celery workers.

The completed unit must automatically process uploaded meeting recordings, generate transcript segments, store transcription data in PostgreSQL, and update meeting processing states without blocking the user interface.

---

# Design

## User Experience

After Unit 5 completes an audio upload, the meeting enters the transcription workflow automatically.

The user should never manually start transcription.

The Meeting Details page should communicate that the audio is being processed through an AI pipeline.

The user experience flow becomes:

```

Audio Uploaded

↓

Processing Queued

↓

Transcribing

↓

Transcript Generated

↓

AI Processing Pending

```

The interface should clearly show:

- Current processing stage
- Upload completion status
- Transcription progress state
- Transcript availability
- Processing errors if they occur

The user should not experience a blocking loading screen.

All transcription happens asynchronously in the background.

---

# Visual Design

## Processing Status Component

The Meeting Details page should include a processing timeline component.

Example:

```

Meeting Audio

✓ Uploaded

↓

✓ Queued

↓

⟳ Transcribing

↓

○ Transcript Ready

↓

○ AI Analysis Pending

```

The component should support:

- Loading states
- Success states
- Failure states
- Retry indication

---

## Transcript Viewer

After successful transcription, users should see a transcript timeline.

Each transcript segment displays:

```

00:00:05

Speaker Unknown

Welcome everyone to today's meeting.

```

Speaker labels remain placeholders because speaker diarization is intentionally excluded from this unit.

Future Unit:

```

Speaker 1 → John
Speaker 2 → Sarah

```

will be handled through the diarization system.

---

## UI Restrictions

This unit does NOT include:

- Transcript editing
- Speaker identification
- Live transcription
- Real-time streaming
- Transcript correction tools

The transcript is read-only.

---

# Implementation

# 1. Backend Architecture

The transcription system follows the existing EchoTask architecture:

```

Next.js Frontend

↓

Django REST API

↓

PostgreSQL

↓

Celery Queue

↓

Redis Broker

↓

Transcription Worker

↓

faster-whisper

↓

Transcript Storage

```

The frontend never communicates directly with Whisper.

Whisper execution belongs exclusively inside Celery workers.

---

# 2. Meeting Processing Lifecycle

Unit 5 introduced:

```

UPLOADED

↓

QUEUED

↓

PROCESSING

```

Unit 6 extends the lifecycle:

```

UPLOADED

↓

QUEUED

↓

TRANSCRIBING

↓

TRANSCRIBED

↓

AI_PENDING

```

Future Unit 7 begins from:

```

AI_PENDING

↓

ANALYZING

↓

COMPLETED

```

---

# 3. Database Models

## Transcript Model

Create a Transcript model responsible for storing transcription metadata.

Fields:

```

id

meeting_id

status

language

detected_language_probability

whisper_model

transcription_version

duration_seconds

processing_started_at

processing_completed_at

processing_duration_seconds

average_confidence

raw_whisper_output_path

created_at

updated_at

```

---

## Transcript Status

Allowed values:

```

QUEUED

TRANSCRIBING

COMPLETED

FAILED

```

> `COMPLETED` is the terminal status for the `Transcript` record itself, meaning the Whisper transcription finished successfully. This corresponds to the `TRANSCRIBED` meeting processing state in the lifecycle flow, after which the meeting transitions to `AI_PENDING` for the next pipeline stage.

---

## TranscriptSegment Model

Transcript segments store the actual timestamped text.

Fields:

```

id

transcript_id

segment_index

start_time

end_time

text

speaker_label

confidence

created_at

```

---

## TranscriptSegment Rules

Each segment must:

- belong to exactly one transcript
- maintain chronological ordering
- preserve Whisper timestamps
- remain immutable after creation

Ordering:

```

segment_index ASC

```

---

# 4. Raw Whisper Output Storage

The system must store two versions of transcription data.

## Raw Output

Stored as JSON for:

- debugging
- model comparison
- future improvements
- audit purposes

Example:

```

storage/

meetings/

2026/

07/

meeting-id/

transcription/

raw_whisper_output.json

```

---

## Normalized Output

Stored in PostgreSQL:

```

Transcript

*

TranscriptSegment

```

The application uses normalized data for:

- transcript display
- search
- AI extraction
- traceability

---

# 5. faster-whisper Integration

EchoTask uses:

```

faster-whisper

```

as the speech-to-text engine.

The implementation must NOT use:

```

openai-whisper

```

---

## Model Configuration

Default model:

```

small

```

The model must be configurable through environment variables.

Example:

```

WHISPER_MODEL=small

```

Supported future values:

```

tiny

base

small

medium

large-v3

```

---

## Language Detection

Language detection remains automatic.

Store:

- detected language
- confidence probability

Example:

```

language=en

probability=0.98

```

---

# 6. Celery Worker Implementation

Create a dedicated transcription task.

Example:

```

workers/

```
transcription.py
```

```

Responsibilities:

1. Receive meeting ID
2. Retrieve audio path
3. Validate audio availability
4. Prepare audio
5. Execute faster-whisper
6. Save raw output
7. Create transcript records
8. Update meeting status
9. Trigger AI_PENDING state

---

## Worker Flow

```

Celery Task Received

↓

Load Meeting

↓

Verify Audio Exists

↓

Update Status: TRANSCRIBING

↓

Normalize Audio

↓

Run faster-whisper

↓

Save Raw JSON

↓

Create Transcript

↓

Create TranscriptSegments

↓

Update Status: TRANSCRIBED

↓

Set AI_PENDING

```

---

# 7. Audio Pre-processing

Before transcription:

```

Original Audio

↓

Temporary Processing File

↓

FFmpeg Normalization

↓

16kHz Mono PCM WAV

↓

faster-whisper

```

Requirements:

- Never modify original uploaded audio
- Temporary files must be deleted after processing
- Failed jobs must clean temporary files

---

# 8. Retry Handling

Celery retry policy:

Maximum retries:

```

3 attempts

```

Strategy:

```

Exponential Backoff

```

Example:

```

Attempt 1

↓

30 seconds

↓

Attempt 2

↓

60 seconds

↓

Attempt 3

```

After final failure:

Update:

```

status = FAILED

```

Store:

```

failure_reason

```

for debugging.

---
```

**Part 2 will contain:**

* Dependencies
* Dependency File Updates (`requirements/base.txt`)
* Verification Checklist
* Architectural Updates
* Documentation Updates
* Completion Criteria


