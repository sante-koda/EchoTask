# refinement 2 — Large Audio Chunking & Groq Transcription Refinement

Read `context/AGENTS.md` before starting

## Goal

Refactor the transcription pipeline to use **Groq Whisper as the sole transcription provider** while supporting arbitrarily large meeting recordings through automatic audio chunking. Remove all Google Cloud Speech-to-Text integration from the codebase, configuration, and documentation. The completed system must automatically split oversized audio, transcribe each chunk with Groq, merge the results into a single transcript, and continue through the existing AI insight pipeline without any changes to downstream components.

---

# Background

The previous refinement introduced Google Cloud Speech-to-Text as a fallback provider for recordings larger than Groq's upload limit.

This approach is no longer acceptable because:

- Google Cloud requires billing configuration.
- The project should remain easy to deploy for developers, lecturers, and examiners.
- EchoTask should minimize infrastructure dependencies.
- One transcription provider is simpler to maintain.

The new architecture will use **only Groq Whisper**, with automatic chunking performed locally before upload.

---

# Required Architectural Changes

## Remove Google Cloud Speech-to-Text Completely

Remove every Google STT dependency from the project.

This includes:

### Backend

Remove:

- google-cloud-speech
- google-auth
- google-api-core
- any Google STT client wrappers
- any Google STT provider classes
- any selector logic that references Google

Delete any files such as:

```text
services/transcription/google_provider.py

services/transcription/google_stt.py

services/google/

workers/google_transcription.py
```

(if they exist)

---

### Environment Variables

Remove:

```env
GOOGLE_APPLICATION_CREDENTIALS

GOOGLE_CLOUD_PROJECT

GOOGLE_STT_LOCATION

GOOGLE_STT_BUCKET
```

Remove all references to them from:

- settings.py
- config
- environment validation
- documentation

---

### Documentation

Update:

- architecture.md
- ai-pipeline.md
- processing-pipeline.md
- deployment.md
- environment.md
- setup.md

Every document should now describe Groq as the only transcription provider.

---

# New Architecture

The transcription pipeline becomes:

```text
Upload Audio
      │
      ▼
Determine File Size
      │
      ├───────────────┐
      │               │
≤ Maximum Size   > Maximum Size
      │               │
      ▼               ▼
 Groq Whisper    Audio Chunking
      │               │
      │         Multiple Chunks
      │               │
      │               ▼
      │      Groq Whisper
      │      (parallel or sequential)
      │               │
      └───────────────┘
              │
              ▼
      Merge Transcript
              │
              ▼
      AI Insight Pipeline
```

The remainder of the system must not know whether chunking occurred.

---

# Implementation

---

## 1. Create Audio Chunking Service

Create:

```text
services/transcription/chunker.py
```

Responsibilities:

- inspect audio duration
- inspect file size
- split audio into manageable chunks
- preserve chronological order
- return chunk metadata

Suggested interface:

```python
chunk_audio(audio_path) -> List[AudioChunk]
```

Each chunk should contain:

- index
- temporary path
- start offset
- duration

---

## 2. Chunk Size Strategy

Do **not** simply split by file size.

Split by duration.

Recommended:

10-minute chunks

Example:

```
Meeting

62 minutes

↓

Chunk 1

0–10

Chunk 2

10–20

Chunk 3

20–30

...

Chunk 7

60–62
```

Reason:

- natural timestamp offsets
- easier transcript merging
- easier retries

---

## 3. Audio Processing

Use FFmpeg.

Requirements:

- preserve original sample rate
- preserve channels
- preserve encoding where possible

Avoid unnecessary transcoding.

Only re-encode when required by Groq.

---

## 4. Transcription Worker

Current:

```
audio

↓

Groq
```

Replace with:

```
audio

↓

Determine if chunking needed

↓

Chunk

↓

Transcribe chunk

↓

Transcribe chunk

↓

Transcribe chunk

↓

Merge transcript
```

---

## 5. Parallel Processing

If multiple Celery workers exist:

Chunks may be processed concurrently.

Otherwise:

Process sequentially.

Implementation must support both.

---

## 6. Transcript Merge Service

Create:

```text
services/transcription/merge.py
```

Responsibilities:

- merge transcript text
- merge timestamps
- offset timestamps
- preserve ordering
- remove duplicate overlaps if introduced

Output must match the existing Transcript model exactly.

---

## 7. Timestamp Offset

Each chunk starts at zero.

Example:

Chunk 2:

```
00:00
```

Actually becomes:

```
00:10:00
```

Offset all timestamps before persistence.

---

## 8. Temporary Files

Store chunks under:

```
media/temp/chunks/
```

or

```
media/tmp/
```

After successful merge:

Delete every chunk automatically.

Never leave orphan temporary files.

---

## 9. Configuration

Replace provider settings with:

```env
TRANSCRIPTION_PROVIDER=groq

MAX_GROQ_FILE_MB=24

CHUNK_DURATION_MINUTES=10

MAX_PARALLEL_TRANSCRIPTIONS=4
```

---

## 10. Logging

Log:

```
Meeting ID

Original Size

Chunk Count

Chunk Duration

Transcription Time

Merge Time

Total Processing Time
```

Example:

```
Meeting

82 MB

↓

8 chunks

↓

Groq transcription complete

↓

Merged transcript

↓

Processing finished
```

---

## 11. Error Recovery

If chunk 4 fails:

Retry only chunk 4.

Never restart the entire meeting.

If retries exceed limits:

Meeting status:

```
FAILED
```

with detailed diagnostics.

---

## 12. AI Pipeline

No changes.

Pipeline remains:

```
Transcript

↓

Insight Provider Layer

↓

Tasks

↓

Risks

↓

Questions

↓

Summary

↓

Database
```

---

## 13. Frontend

No UI changes.

Users still see:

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

Chunking must remain completely invisible to the user.

---

# Dependencies (Install using uv)

Install only if missing:

```bash
uv add groq

uv add ffmpeg-python

uv add mutagen

uv add pydub
```

System dependency:

Install FFmpeg and ensure the executable is available on the system PATH.

---

# Code Quality Requirements

During implementation:

- Remove dead code.
- Remove obsolete imports.
- Remove unused settings.
- Remove unreachable provider selection logic.
- Remove Google Cloud integration completely.
- Ensure no broken imports remain.
- Ensure linting passes.
- Ensure typing remains valid.
- Ensure all services remain modular.
- Maintain existing architecture boundaries.

---

# Validation & Testing (Mandatory)

After implementation, perform a complete audit of the transcription pipeline.

## Static Validation

Verify:

- No Google STT imports remain.
- No Google environment variables remain.
- No broken imports exist.
- All unit tests compile.

---

## Functional Tests

Test using:

### Small recording

- under 10 MB

Expected:

- no chunking
- direct Groq transcription

---

### Medium recording

- 20 MB

Expected:

- direct Groq transcription

---

### Large recording

- greater than 24 MB

Expected:

- automatic chunking
- every chunk transcribed
- transcript merged
- timestamps preserved

---

### Very large recording

- approximately 1 hour

Expected:

- chunking
- successful merge
- AI insights generated
- tasks extracted
- transcript rendered correctly
- meeting completes successfully

---

## End-to-End Pipeline Test

Verify the complete workflow:

```
Upload Meeting

↓

Store File

↓

Queue Celery Job

↓

Chunk Audio (if required)

↓

Groq Whisper Transcription

↓

Merge Transcript

↓

Persist Transcript

↓

Run AI Insight Provider

↓

Extract Tasks

↓

Extract Decisions

↓

Extract Risks

↓

Generate Summary

↓

Store Database Records

↓

Frontend Displays Transcript

↓

Frontend Displays AI Insights

↓

Meeting Status = COMPLETED
```

---

## Regression Testing

Confirm that:

- Existing small audio uploads still work.
- Existing task generation still works.
- Existing notifications still work.
- Existing search indexes remain unaffected.
- Existing meeting history remains unaffected.
- No frontend regressions are introduced.

---

# Completion Criteria

This refinement is complete only when:

- ✅ Google Cloud Speech-to-Text has been completely removed from the project.
- ✅ Groq is the sole transcription provider.
- ✅ Large recordings are automatically chunked.
- ✅ Chunk transcripts are merged accurately.
- ✅ Timestamp integrity is preserved.
- ✅ Temporary chunk files are cleaned up.
- ✅ AI insight generation functions normally after merged transcription.
- ✅ End-to-end pipeline testing passes for both small and large meetings.
- ✅ No runtime, linting, import, or configuration errors remain.
- ✅ The entire transcription and AI pipeline is production-ready and conforms to the project's architectural standards.