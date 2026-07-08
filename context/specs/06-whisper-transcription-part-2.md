# `unit-06-whisper-transcription-pipeline-part-2.md`

```markdown id="8n5qz"
# Unit 6 — Whisper Transcription Pipeline (Celery)

## Dependencies

This unit introduces the speech-to-text infrastructure required for EchoTask's AI processing pipeline.

All dependencies must be added without removing the existing requirements structure.

The project continues using:

```

backend/requirements/

├── base.txt

├── development.txt

└── production.txt

```

---

# Python Dependencies

Add the following packages.

## AI Transcription

```

faster-whisper
torch
torchaudio

```

Purpose:

- faster-whisper → speech-to-text engine
- torch → machine learning runtime
- torchaudio → audio processing utilities

---

## Audio Processing

```

ffmpeg-python

```

Purpose:

- Python interface for FFmpeg operations
- Audio normalization before transcription
- Format conversion support

---

## Background Processing

```

celery
redis
django-celery-results
django-celery-beat

```

Purpose:

- Celery → asynchronous task execution
- Redis → message broker
- django-celery-results → task result persistence
- django-celery-beat → scheduled background tasks

---

# System Dependencies

The following must exist on the server environment.

They are NOT installed through Python dependency management.

---

## FFmpeg

Required for:

- audio conversion
- normalization
- format handling

Verification:

```

ffmpeg -version

```

Expected:

```

FFmpeg version information

```

---

## Redis Server

Required as Celery broker.

Verification:

```

redis-cli ping

```

Expected:

```

PONG

```

---

## PostgreSQL

Required for:

- transcript metadata
- transcript segments
- processing states

Verification:

```

PostgreSQL connection successful

```

---

# Dependency File Updates

Completion of this unit requires updating dependency files.

---

# backend/requirements/base.txt

Add:

```

# AI Transcription

faster-whisper

torch

torchaudio

# Audio Processing

ffmpeg-python

# Background Processing

celery

redis

django-celery-results

django-celery-beat

```

---

# backend/requirements/development.txt

No new dependencies required.

Continue inheriting from:

```

base.txt

```

Development-only debugging packages remain unchanged.

---

# backend/requirements/production.txt

No additional packages required.

Production continues inheriting from:

```

base.txt

```

---

# Verification Checklist

## Backend Setup

Verify:

- Django starts successfully
- PostgreSQL connection works
- Redis connection works
- Celery worker starts
- Celery task discovery works
- faster-whisper imports successfully
- Whisper model downloads successfully
- Database migrations complete

---

# Database Verification

Confirm:

## Transcript Table

Exists with:

- meeting relationship
- processing status
- language metadata
- Whisper metadata
- timestamps

---

## TranscriptSegment Table

Exists with:

- transcript relationship
- segment ordering
- timestamps
- text content
- confidence value

---

# Transcription Pipeline Verification

Test:

```

Meeting Upload

↓

Celery Task Created

↓

Worker Receives Job

↓

Audio Validation

↓

Audio Normalization

↓

faster-whisper Execution

↓

Raw JSON Generated

↓

Transcript Created

↓

Segments Created

↓

Meeting Updated

```

---

# Audio Processing Verification

Verify:

- MP3 files process correctly
- WAV files process correctly
- M4A files process correctly
- Temporary files are removed
- Original uploads remain unchanged

---

# Whisper Verification

Confirm:

- Model loads successfully
- Audio transcription completes
- Timestamp segments are generated
- Language detection works
- Confidence values are stored

---

# Failure Testing

Test:

## Missing Audio File

Expected:

```

FAILED

```

---

## Corrupted Audio

Expected:

```

FAILED
+
error message stored

```

---

## Worker Failure

Expected:

- Celery retry occurs
- Exponential backoff applied
- Final failure recorded

---

# API Verification

Confirm endpoints:

```

GET /api/v1/meetings/{id}/transcript/

GET /api/v1/meetings/{id}/transcript/segments/

GET /api/v1/meetings/{id}/processing-status/

```

Return:

- correct permissions
- ordered segments
- current processing state

---

# Frontend Verification

Confirm:

- Processing timeline displays
- Status updates appear
- Transcript loads after completion
- Transcript segments render correctly
- Empty states work
- Failure states display correctly
- Mobile layout remains functional

---

# Architectural Updates

The following decisions become permanent EchoTask architecture rules.

---

# Transcription Architecture

EchoTask transcription is fully asynchronous.

The architecture becomes:

```

Meeting Audio

↓

Filesystem Storage

↓

Celery Queue

↓

Transcription Worker

↓

Audio Normalization

↓

faster-whisper

↓

Transcript Generation

↓

TranscriptSegment Creation

↓

PostgreSQL Persistence

↓

Frontend Retrieval

```

---

# Whisper Technology Decision

Permanent decision:

```

Speech-to-text engine:

faster-whisper

```

The system must not use:

```

openai-whisper

```

---

# Model Management

Default model:

```

small

```

The model must always be configurable.

Configuration source:

```

environment variables

```

Example:

```

WHISPER_MODEL=small

```

Future upgrades must not require architectural changes.

---

# Transcript Storage Decision

Permanent storage model:

```

Transcript

*

TranscriptSegment

```

Rules:

- Transcript metadata belongs in PostgreSQL
- Segments belong in PostgreSQL
- Raw Whisper output is preserved
- Audio files remain in filesystem storage

---

# Worker Responsibility Rules

Celery transcription workers are responsible for:

- audio retrieval
- preprocessing
- transcription
- segmentation
- validation
- persistence
- retry handling

Workers must NOT:

- contain frontend logic
- bypass Django ORM rules
- write directly to unrelated services

---

# Processing State Rules

The official processing lifecycle is:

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

Unit 7 begins processing from:

```

AI_PENDING

```

---

# Future Compatibility

Unit 6 prepares the architecture for:

- speaker diarization
- AI extraction
- transcript search
- semantic embeddings
- RAG retrieval
- transcript versioning
- live transcription

Future features must extend this pipeline.

---

# Documentation Updates

The following documents must be updated before Unit 6 is considered complete.

---

# architecture.md

Update:

## AI & Background Processing Model

Replace transcription flow with:

```

Meeting Audio Upload

↓

Filesystem Storage

↓

Celery Queue

↓

Audio Normalization

↓

faster-whisper Worker

↓

Transcript Generation

↓

TranscriptSegment Storage

↓

AI_PENDING

```

---

Update worker responsibilities:

Add:

- audio preprocessing
- Whisper execution
- transcript generation
- segment creation
- transcription retries

---

## Storage Model

Add:

Database stores:

- transcript metadata
- transcript segments
- transcription statistics

Filesystem stores:

- original audio
- raw Whisper JSON

---

# database-design.md

Add:

## Transcript Entity

Document:

- fields
- relationships
- lifecycle states

---

Add:

## TranscriptSegment Entity

Document:

- timestamp storage
- ordering
- transcript relationship

---

# ai-pipeline.md

Update ingestion pipeline:

```

Audio Upload

↓

Validation

↓

Storage

↓

Celery Queue

↓

faster-whisper

↓

Transcript Validation

↓

AI Analysis

```

Document:

- retry policy
- raw output storage
- transcription metadata

---

# code-standards.md

Add:

## AI Service Rules

- AI models are accessed through service layers
- Workers do not contain model configuration
- Environment variables control AI settings
- AI output requires validation before persistence

---

## Storage Rules

Add:

- Raw AI outputs must be preserved when useful
- Temporary processing files must be deleted
- Storage access must use backend services

---

# project-overview.md

Update only if user-facing workflow descriptions change.

Add:

Meeting processing now includes:

```

Upload

↓

Transcription

↓

AI Analysis

```

---

# ai-docs/system-overview.md

Create or update:

Document:

- faster-whisper role
- Celery architecture
- transcript generation workflow
- storage design

---

# development-roadmap.md

Mark:

```

Unit 6 Completed:

Whisper transcription pipeline implemented

```

---

# CHANGELOG.md

Add:

```

Added asynchronous Whisper transcription pipeline.

Added transcript storage system.

Added Celery transcription workers.

Added timestamped transcript segments.

```

---

# Completion Criteria

Unit 6 is complete only when:

- faster-whisper is integrated successfully
- Celery transcription workers run successfully
- Uploaded audio automatically enters transcription
- Transcript records are created
- Transcript segments are stored correctly
- Raw Whisper output is preserved
- Processing states update correctly
- Retry handling works
- Frontend displays completed transcripts
- All verification checks pass
- Dependency files are updated
- Architecture documentation is synchronized
- Database documentation is synchronized
- AI pipeline documentation is synchronized

The implementation of Unit 6 creates the official foundation for all future EchoTask intelligence features.
```

---


