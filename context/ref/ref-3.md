# refinement 3 —  AssemblyAI Transcription 

Read `context/AGENTS.md` before starting

You are a Senior Backend Engineer responsible for replacing EchoTask's current transcription provider with AssemblyAI.

Your task is to migrate the speech-to-text layer to AssemblyAI while keeping the existing EchoTask architecture, Celery workflow, database models, and frontend behavior unchanged.

Do not perform unrelated refactoring.
Do not remove working functionality.
Investigate the current transcription implementation first, then implement the migration cleanly.

====================================================
OBJECTIVE
====================================================

Replace the existing transcription provider with AssemblyAI.

The new pipeline should become:

Meeting Audio Upload
        ↓
Django Backend
        ↓
File Storage
        ↓
Celery Transcription Worker
        ↓
AssemblyAI Speech-to-Text API
        ↓
Transcript Processing
        ↓
Transcript Segments Stored
        ↓
AI Insight Pipeline
        ↓
Frontend Display

====================================================
CONFIGURATION
====================================================

Add AssemblyAI configuration using environment variables.

Add:

ASSEMBLYAI_API_KEY=

Never hardcode API keys.

Load the key through Django settings.

Example:

ASSEMBLYAI_API_KEY = env.str("ASSEMBLYAI_API_KEY")

====================================================
IMPLEMENTATION TASKS
====================================================

1. Audit Current Transcription System

Identify:

- current transcription service
- Celery transcription tasks
- audio processing utilities
- transcript models
- transcript serializers
- frontend transcript rendering flow

Understand the current pipeline before modifying anything.

====================================================

2. Implement AssemblyAI Provider

Create a dedicated transcription service:

Example:

services/transcription/assemblyai.py

Responsibilities:

- authenticate with AssemblyAI
- upload audio files
- submit transcription jobs
- poll transcription status
- retrieve completed transcript
- handle failures
- return normalized transcript data

The service must not contain business logic.

====================================================

3. Preserve Existing Interface

Do not make Celery tasks depend directly on AssemblyAI.

Keep an abstraction:

TranscriptionProvider

Example:

TranscriptionProvider
        |
        └── AssemblyAIProvider

This allows future providers to be swapped easily.

====================================================

4. Handle Large Audio Files

Implement support for long meeting recordings.

Requirements:

- Do not send oversized files directly if limits are exceeded.
- Support chunking if required.
- Preserve transcript ordering.
- Merge chunk transcripts correctly.

Each transcript segment must maintain:

- text
- start timestamp
- end timestamp
- speaker information if available

====================================================

5. Speaker Diarization

Enable AssemblyAI speaker diarization if supported.

Map speakers into EchoTask transcript format.

Example:

Speaker A:
"We need to complete the report."

Speaker B:
"I will handle that."

====================================================

6. Error Handling

Handle:

- invalid API key
- network failure
- timeout
- AssemblyAI service failure
- invalid audio format
- failed transcription job

Failures should:

- update meeting processing status
- store useful error messages
- retry recoverable failures through Celery

====================================================

7. Celery Integration

Update transcription workers.

Ensure:

- worker starts transcription
- status changes correctly

Example:

UPLOADED
    ↓
TRANSCRIBING
    ↓
TRANSCRIBED
    ↓
ANALYZING


Ensure failed jobs become:

FAILED

with a meaningful reason.

====================================================

8. Logging

Add structured logs:

Meeting ID

Audio filename

File size

Provider

Transcription start time

Transcription completion time

Duration processed

Transcript length

Failure reason

====================================================

9. Remove Old Transcription Provider

After successful migration:

Remove:

- unused transcription code
- unused dependencies
- unused environment variables
- old provider imports
- dead configuration

Only remove code that is no longer used.

====================================================
TESTING REQUIREMENTS
====================================================

Run full pipeline tests.

Test:

1. Small audio file

Verify:

✓ upload works

✓ AssemblyAI receives audio

✓ transcript generated

✓ transcript stored

✓ frontend displays transcript


2. Long meeting recording

Verify:

✓ large file handling

✓ no timeout

✓ transcript order preserved


3. Failed API request

Verify:

✓ error handling works

✓ Celery retry works

✓ meeting status updates correctly


====================================================
END-TO-END VALIDATION
====================================================

Perform a complete EchoTask workflow:

1. Create meeting

2. Upload meeting audio

3. Start processing

4. Verify Celery worker execution

5. Verify AssemblyAI transcription

6. Verify transcript database records

7. Verify AI insight pipeline receives transcript

8. Verify frontend displays:

- transcript
- timestamps
- speakers (if available)


====================================================
FINAL REPORT
====================================================

Provide:

1. Files changed

2. Files removed

3. Dependencies added/removed

4. Environment variables added

5. Architecture changes

6. Test results

7. Remaining limitations

Do not mark this task complete until the complete pipeline from audio upload to frontend transcript rendering has been verified.