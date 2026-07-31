# EchoTask Refinement — Fix Transcription Timeout & Resource Exhaustion

Read `context/AGENTS.md` before starting

## Context

The primary transcription provider is **AssemblyAI**.

The fallback is currently a **local Faster-Whisper/Ollama-based transcription**, which is causing severe resource exhaustion on my development machine.

Machine specs:

* 8 GB RAM
* ~20 GB free disk
* Ubuntu WSL
* Celery + Redis
* Django backend

Current behavior:

1. AssemblyAI successfully starts processing.
2. Celery reaches the soft time limit:

```
Soft time limit (600s) exceeded
```

3. The transcription manager assumes AssemblyAI failed.
4. It immediately switches to the local Whisper fallback.
5. Local Whisper consumes memory.
6. WSL eventually kills the worker (SIGKILL / OOM).
7. Sometimes WSL shuts down completely.

This is incorrect behavior because AssemblyAI is an asynchronous cloud service and should be allowed to continue processing instead of immediately falling back.

---

# Objective

Refactor the transcription pipeline so that:

* AssemblyAI is treated as the authoritative transcription provider.
* Long-running cloud jobs are handled asynchronously.
* Local Whisper is only used when genuinely appropriate.
* No unnecessary fallback occurs while AssemblyAI is still processing.
* The system no longer exhausts local resources.
* The entire transcription → AI insight pipeline continues to work.

---

# Required Changes

## 1. Audit the transcription workflow

Locate the complete transcription pipeline including:

* Celery task
* transcription manager
* provider selection
* polling logic
* retry logic
* timeout handling
* fallback handling

Document exactly how execution currently flows before making changes.

---

## 2. Remove timeout-driven fallback

The current behavior appears to be:

```
AssemblyAI
↓

wait

↓

Celery soft timeout

↓

fallback to Faster Whisper
```

This must never happen.

Instead:

```
Submit audio to AssemblyAI

↓

Receive transcript ID

↓

Persist transcript ID in database

↓

Finish Celery task

↓

Schedule polling task

↓

Poll AssemblyAI every X seconds

↓

When status == completed

↓

Store transcript

↓

Trigger AI insights
```

The original transcription task should never block waiting for AssemblyAI.

---

## 3. Implement asynchronous polling

Create a dedicated polling task.

Example flow:

```
Upload audio

↓

submit_to_assembly()

↓

save transcript_id

↓

queue poll task

↓

poll

↓

processing

↓

retry later

↓

completed

↓

save transcript

↓

trigger AI insights
```

Do NOT continuously sleep inside one Celery worker.

Polling should use Celery retries or scheduled tasks.

---

## 4. Update transcription states

Introduce clear statuses.

Example:

```
UPLOADED

TRANSCRIPTION_SUBMITTED

TRANSCRIPTION_PROCESSING

TRANSCRIPTION_COMPLETED

TRANSCRIPTION_FAILED

INSIGHT_PROCESSING

COMPLETED
```

The frontend should accurately reflect each state.

---

## 5. Disable automatic fallback

Do NOT invoke Faster Whisper simply because:

* polling took long
* Celery timed out
* AssemblyAI is still processing

Fallback should occur only when:

* AssemblyAI returns a permanent failure
* invalid request
* unsupported media
* authentication failure
* account quota exceeded
* provider unavailable after configured retry policy

A request that is merely "still processing" must never trigger fallback.

---

## 6. Make local fallback optional

Introduce a setting such as:

```
ENABLE_LOCAL_TRANSCRIPTION_FALLBACK=False
```

Development default:

```
False
```

Production can enable it if desired.

---

## 7. Remove blocking waits

Search the codebase for patterns like:

```
while True

time.sleep()

sleep()

await polling loop

blocking requests
```

inside Celery transcription tasks.

Replace them with asynchronous polling using Celery scheduling/retries.

No worker should sit idle waiting for AssemblyAI.

---

## 8. Verify Celery configuration

Ensure transcription workers are appropriate for long-running cloud operations.

Review:

* task time limits
* soft time limits
* retry configuration
* acknowledgement settings
* concurrency
* prefetch multiplier

Recommend adjustments only if required.

---

## 9. Preserve AI insight pipeline

After transcription completes:

```
AssemblyAI

↓

Transcript stored

↓

Meeting status updated

↓

AI Insight pipeline starts

↓

Provider manager

↓

Groq

↓

Gemini

↓

Ollama (final fallback)

↓

Insights stored

↓

Frontend updated
```

Do not break any downstream processing.

---

## 10. Frontend verification

Ensure the frontend displays:

* Uploading
* Submitted
* Processing transcription
* Transcription complete
* AI processing
* Completed
* Failed (with meaningful message)

The UI should poll or refresh appropriately so users see progress without needing to reload.

---

## 11. Logging

Improve logging to clearly distinguish:

```
Submitted transcription job
```

```
Polling transcription status
```

```
Still processing
```

```
Completed
```

```
Permanent failure
```

```
Fallback invoked
```

Avoid ambiguous "transcription failed" messages when the job is simply still running.

---

## 12. Testing

After implementation, perform an end-to-end validation.

Test:

* Small audio file
* Medium audio file
* Large audio file
* Slow AssemblyAI response
* Temporary network interruption
* Permanent AssemblyAI failure
* Disabled fallback
* Enabled fallback
* AI insight generation after transcription
* Frontend status updates
* Celery worker stability

Confirm that:

* No Celery soft time limit is exceeded due to waiting on AssemblyAI.
* No unnecessary local fallback occurs.
* WSL remains stable and does not run out of memory.
* The transcription pipeline completes successfully.
* AI insights are generated after transcription.
* The frontend correctly reflects every processing stage.
* The full upload → transcription → AI insights → persistence workflow operates reliably.

If any issues are discovered during testing, fix them, rerun the affected tests, and continue until the pipeline is stable. Provide a final report summarizing the root causes, changes made, tests performed, and any remaining limitations.
