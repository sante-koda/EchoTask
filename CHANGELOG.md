# Changelog

## [0.1.0] — 2026-07-07

### Added

- Asynchronous Whisper transcription pipeline (faster-whisper)
- Transcript storage system (Transcript + TranscriptSegment models)
- Celery transcription workers with exponential backoff retry
- Timestamped transcript segments with confidence scoring
- FFmpeg audio normalization (16kHz mono PCM WAV)
- Raw Whisper JSON output preservation
- Transcript API endpoints:
  - `GET /api/meetings/{id}/transcript/`
  - `GET /api/meetings/{id}/transcript/segments/`
  - `GET /api/meetings/{id}/processing-status/`
- Added transcript timeline viewer
- Added synchronized audio playback
- Added transcript navigation (timestamp click → audio seek)
- Added client-side transcript search
