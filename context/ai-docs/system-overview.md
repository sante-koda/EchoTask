# System Overview — EchoTask AI Pipeline

## faster-whisper Role

faster-whisper is EchoTask's speech-to-text engine, running inside Celery workers. It converts uploaded meeting audio into timestamped transcripts.

Key characteristics:
- Uses CTranslate2 for efficient inference on CPU
- Model configurable via `WHISPER_MODEL` env var (default: `small`)
- Automatic language detection with confidence scoring
- Generates per-segment confidence values
- Raw JSON output preserved for debugging and audit

## Celery Architecture

EchoTask uses a two-stage Celery pipeline:

1. **process_meeting_audio** — Sets meeting status to QUEUED, dispatches transcription task
2. **transcribe_meeting** — Full transcription workflow: audio validation → FFmpeg normalization → faster-whisper inference → raw JSON storage → Transcript + TranscriptSegment persistence → status progression to AI_PENDING

Retry policy: 3 attempts with exponential backoff (30s → 60s → 120s)

## Transcript Generation Workflow

1. Meeting audio is uploaded and stored on filesystem
2. Celery worker receives the meeting ID
3. Audio file is validated (exists, readable)
4. FFmpeg converts to 16kHz mono PCM WAV (temporary file)
5. faster-whisper transcribes the normalized audio
6. Raw Whisper output is saved as JSON: `{MEDIA_ROOT}/transcriptions/raw/{meeting_id}/raw_whisper_output.json`
7. Transcript metadata record is created in PostgreSQL
8. Transcript segments are bulk-inserted with timestamps and confidence
9. Temporary files are cleaned up
10. Meeting status progresses: TRANSCRIBING → TRANSCRIBED → AI_PENDING

## Storage Design

| Data | Location | Format |
|------|----------|--------|
| Original audio | `{MEDIA_ROOT}/meetings/{id}/` | Original format |
| Raw Whisper output | `{MEDIA_ROOT}/transcriptions/raw/{id}/` | JSON |
| Transcript metadata | PostgreSQL (`transcripts` table) | Structured |
| Transcript segments | PostgreSQL (`transcript_segments` table) | Structured |
