## Transcription Service Layer

EchoTask uses a two-tier transcription system:

### Primary: AssemblyAI (Cloud API)
- AssemblyAI is the default speech-to-text engine
- Converts uploaded meeting audio into timestamped transcripts with speaker diarization
- Configured via `ASSEMBLYAI_API_KEY` environment variable

### Fallback: Local Whisper (faster-whisper)
- If AssemblyAI fails (API error, timeout, rate limit, connection failure, service unavailable), the system automatically falls back to local Whisper inference
- Uses `base.en` model (configurable via `WHISPER_MODEL_SIZE`)
- Runs on CPU with int8 quantization (configurable via `WHISPER_DEVICE`, `WHISPER_COMPUTE_TYPE`)
- No external API dependency — transcription works offline

### Orchestration: TranscriptionManager
All transcription goes through `TranscriptionManager`, which:
1. Attempts AssemblyAI first
2. On failure, logs the failure and switches to local Whisper
3. Returns the result regardless of which provider succeeded
4. Exposes `provider_used` property for logging/audit

### Chunking
For recordings longer than the chunking threshold (default 5 minutes), the audio is automatically split into duration-based chunks, each chunk is transcribed separately, and the results are merged with correct timestamp offsets.

### Pipeline Position
1. Audio file is uploaded to the server
2. Meeting record is created
3. Celery task (`transcribe_meeting`) is enqueued
4. Audio is normalized (16kHz mono PCM WAV) for consistent processing
5. If audio duration exceeds `CHUNK_DURATION_MINUTES`, audio is chunked by duration
6. Each chunk (or the full audio) is sent to TranscriptionManager
7. TranscriptionManager attempts AssemblyAI first; falls back to Whisper on failure
8. If chunked, individual transcript results are merged with offset timestamps
9. Transcript and TranscriptSegment records are created in the database
10. AI insight pipeline is triggered

### Deployment Notes
- Whisper fallback should run on a dedicated Celery worker queue (`transcription_worker`) to prevent blocking other tasks
- The model downloads once on first use and is cached at `~/.cache/huggingface/` or the path specified by `WHISPER_CACHE_DIR`
- Required system packages: `ffmpeg`, `python3`
