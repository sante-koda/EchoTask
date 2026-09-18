# Unit 26 — Browser Live Recording

Read `context/AGENTS.md` before starting

## 1. Goal

Implement and complete **browser-based live audio recording for EchoTask meetings**.

The feature must allow an authenticated user to open an EchoTask meeting, grant microphone access, start a recording, pause/resume it, stop it, and produce a valid audio file that enters the **existing EchoTask audio upload and processing pipeline**.

The first implementation step is a **Current Implementation Audit**. The agent must inspect the repository and determine whether browser recording is:

- not implemented
- partially implemented
- fully implemented
- implemented but incomplete/incorrect

The agent must adapt the implementation work to the actual state discovered rather than blindly recreating the feature.

---

## 2. Current Implementation Audit

### 2.1 Purpose

Before changing any code, inspect the current EchoTask repository and determine exactly what already exists for browser live recording.

Do not assume that a previous specification or planned unit was implemented. The repository is the source of truth.

### 2.2 Inspect the Frontend

Inspect the current frontend for:

- meeting detail pages
- meeting audio components
- upload components
- existing recorder components
- audio/player components
- recording hooks
- media utilities
- browser `MediaRecorder` usage
- `navigator.mediaDevices.getUserMedia`
- recording state types
- audio Blob/File generation
- microphone permission handling
- recording timer
- pause/resume controls
- recording UI
- recording-related notifications
- existing meeting state/query hooks

Search for terms including:

```text
MediaRecorder
getUserMedia
mediaDevices
audio/webm
recording
recorder
microphone
MediaStream
ondataavailable
onRecordingComplete
```

Do not limit the audit to expected filenames.

### 2.3 Inspect the Existing Upload Pipeline

Trace the current upload implementation from frontend to backend:

```text
Frontend upload component
        ↓
POST /api/meetings/{meeting_id}/upload/
        ↓
Django upload view
        ↓
validation
        ↓
storage service
        ↓
Meeting metadata
        ↓
Celery processing
```

Identify the exact current:

- upload endpoint
- upload request field
- validation rules
- accepted formats
- maximum file size
- storage service
- storage path generation
- Meeting model fields
- processing-status transitions
- Celery dispatch
- transcription handoff

Do not create a second upload pipeline if the existing one already supports the recording format.

### 2.4 Inspect Existing Documentation

Review relevant project documentation, including where applicable:

- `architecture.md`
- `database-design.md`
- `ai-pipeline.md`
- `processing-pipeline.md`
- `api-specification.md`
- `testing-specification.md`
- `code-standards.md`
- current unit specifications
- frontend/design documentation

Determine whether browser recording is documented and whether that documentation matches the code.

### 2.5 Audit Existing Backend Support

Determine whether backend changes are actually required.

Inspect:

- upload endpoint
- audio validation
- MIME validation
- file extension handling
- storage service
- Meeting model
- serializer
- Celery processing
- transcription worker

Specifically verify whether the current upload pipeline accepts browser-generated WebM/Opus audio.

Do not modify the backend merely to accommodate a frontend implementation if the existing system already supports the format.

### 2.6 Audit Existing Status Handling

Determine how the application currently represents:

**Recording state** — examples may include:

```text
IDLE
REQUESTING_PERMISSION
RECORDING
PAUSED
STOPPING
COMPLETED
ERROR
```

**Processing state** — examples may include:

```text
UPLOADED
QUEUED
TRANSCRIBING
ANALYZING
COMPLETED
FAILED
```

Do not assume these exact values are implemented. Determine the actual code values.

Keep frontend recording state separate from backend processing state.

### 2.7 Audit Current Implementation Status

After inspecting the code, provide an explicit classification:

```text
NOT IMPLEMENTED
PARTIALLY IMPLEMENTED
FULLY IMPLEMENTED
IMPLEMENTED BUT INCOMPLETE/INCORRECT
```

Support the classification with evidence, including exact files, components, functions/hooks, and behaviors.

### 2.8 Audit Gap Between Specification and Code

Compare intended functionality with actual implementation and report:

- already implemented requirements
- partially implemented requirements
- missing requirements
- incorrect implementations
- duplicated implementations
- architectural inconsistencies
- documentation/code mismatches

Only after this audit should implementation begin.

---

## 3. Scope

### In Scope

- browser microphone recording
- microphone permission handling
- recording start
- pause
- resume
- stop
- elapsed recording timer
- recording state management
- browser capability detection
- MIME type selection
- audio chunk collection
- final Blob creation
- final File creation
- local audio preview where appropriate
- recording cleanup
- recording error handling
- integration with the existing meeting UI
- integration of the completed File with the existing upload endpoint
- upload progress after recording stops
- transition into the existing backend processing pipeline
- responsive recording UI
- dark/light mode support
- documentation and testing updates

### Out of Scope

Do not implement:

- real-time transcription
- streaming audio to AssemblyAI during recording
- WebSockets
- server-side live audio streaming
- real-time AI insights
- speaker diarization during recording
- Google Meet recording integration
- Google Calendar integration
- Google OAuth
- task assignment changes
- notification redesign
- changing the AI provider hierarchy
- replacing AssemblyAI
- replacing Faster-Whisper
- moving file storage to Supabase Storage
- replacing the existing filesystem storage architecture
- changing the database provider
- redesigning unrelated meeting pages

---

## 4. Design

### 4.1 User Experience

The user should be able to record directly from an EchoTask meeting.

Conceptual flow:

```text
Meeting
   ↓
Meeting Audio area
   ↓
[ Upload Audio ]   [ Record Meeting ]
                         ↓
                 Microphone Permission
                         ↓
                    Recording
                         ↓
                  [ Pause ] [ Stop ]
                         ↓
                   Recording Complete
                         ↓
                    Local Preview
                         ↓
                   Uploading...
                         ↓
                    Processing...
                         ↓
                   Transcript
                         ↓
                  AI Insights
```

The existing upload flow remains available. Live recording is an additional input path, not a replacement for upload.

### 4.2 Recording State

Maintain clear frontend recording state. Use the actual project's existing types if present; otherwise support the required lifecycle:

```text
IDLE
REQUESTING_PERMISSION
RECORDING
PAUSED
STOPPING
COMPLETED
ERROR
```

The UI must always represent the actual recorder state.

### 4.3 Processing State

After the recorded File is handed to the existing upload endpoint, use the existing backend processing-state system.

Conceptually:

```text
Recording
   ↓
Completed
   ↓
Uploading
   ↓
UPLOADED
   ↓
QUEUED
   ↓
TRANSCRIBING
   ↓
ANALYZING
   ↓
COMPLETED / FAILED
```

Do not create a second backend processing state machine.

---

## 5. Architecture

### 5.1 Frontend Responsibility

The browser is responsible for:

- microphone capture
- MediaRecorder lifecycle
- recording controls
- timer
- local recording artifact
- recording error handling
- local preview
- upload initiation
- upload progress UI

### 5.2 Backend Responsibility

The backend remains responsible for:

- authentication
- meeting access
- upload validation
- storage
- database metadata
- task creation
- Celery processing
- transcription
- insight generation

### 5.3 Integration Boundary

The recorder must expose a clean boundary:

```text
LiveRecorder
     ↓
Completed audio File
     ↓
Existing upload client/service
     ↓
Existing meeting upload endpoint
```

The recorder must not contain Django API implementation details, Celery logic, AssemblyAI logic, AI provider logic, or database logic.

---

## 6. Browser Recording Requirements

### 6.1 Capability Detection

Before recording, verify support for:

- `navigator.mediaDevices`
- `navigator.mediaDevices.getUserMedia`
- `MediaRecorder`

If unsupported, provide a clear user-facing explanation.

### 6.2 Microphone Permission

Request microphone access only when the user initiates recording.

Use:

```text
navigator.mediaDevices.getUserMedia({ audio: true })
```

Do not request camera access.

Handle permission granted, permission denied, missing device, browser restrictions, and device errors.

### 6.3 MIME Type

Do not assume every browser supports the same recording type.

Use `MediaRecorder.isTypeSupported()` to select a supported MIME type.

Prefer a format compatible with the current EchoTask upload pipeline, with:

```text
audio/webm;codecs=opus
```

as the preferred browser recording format where supported.

If an alternative browser-supported format is required, verify that the backend accepts it before using it.

Do not create a frontend-only format that the existing backend rejects.

### 6.4 Recording Chunks

Use `MediaRecorder` to collect audio chunks:

```text
MediaRecorder
      ↓
dataavailable
      ↓
Blob chunks
      ↓
Stop
      ↓
Final Blob
```

Keep chunks only for the active recording session. Do not persist chunks to the database or upload individual chunks in this unit.

---

## 7. Recording Controls

### 7.1 Start

Expected lifecycle:

```text
IDLE
 ↓
REQUESTING_PERMISSION
 ↓
RECORDING
```

When started:

- initialize recording state
- reset chunks
- request microphone
- initialize MediaRecorder
- begin capture
- start timer
- update visual state

### 7.2 Pause

Expected:

```text
RECORDING
 ↓
PAUSED
```

Use native MediaRecorder pause behavior where supported. Pause the elapsed timer consistently with the chosen duration definition.

### 7.3 Resume

Expected:

```text
PAUSED
 ↓
RECORDING
```

Resume without discarding previous audio.

### 7.4 Stop

Expected:

```text
RECORDING / PAUSED
 ↓
STOPPING
 ↓
COMPLETED
```

On stop:

1. stop the recorder
2. capture the final chunk
3. assemble the Blob
4. create the File
5. validate the final artifact
6. release microphone tracks
7. stop the timer
8. expose the File to the upload integration
9. transition into upload state

---

## 8. Recording Timer

Display elapsed recording time in a human-readable form such as:

```text
00:00:00
```

The timer must:

- start with recording
- pause with recording
- resume with recording
- stop when recording stops
- reset for a new recording
- not continue after errors/unmount
- avoid unnecessary rerendering or memory growth

Prefer elapsed-time calculation over a naive increment-only counter.

---

## 9. Final Audio Artifact

After stopping, create a valid Blob and, where required by the upload layer, a File.

The File must have:

- non-zero size for a valid recording
- correct MIME type
- safe generated filename
- actual audio bytes

Do not persist the artifact to a permanent browser database unless the current architecture proves it is necessary.

---

## 10. Local Preview

Where the current UI permits it, provide a local preview before uploading:

```text
Recording complete
Duration: 00:03:42

▶ ─────────────────

[ Re-record ]   [ Upload ]
```

Use the local Blob/File. Do not send preview requests to the backend.

If the existing design already uploads automatically after stopping, preserve that behavior instead of introducing a conflicting confirmation step. The audit determines the correct final interaction.

---

## 11. Upload Integration

After producing a valid File:

```text
File
 ↓
Existing upload mechanism
 ↓
POST /api/meetings/{meeting_id}/upload/
```

Use the existing upload implementation wherever possible.

Do not create another upload endpoint or duplicate validation, authentication, storage logic, filename sanitization, MIME detection, or status handling.

The recorded File should behave as another valid input to the existing audio upload workflow.

---

## 12. Upload Progress

Provide clear feedback after recording:

```text
Recording complete
       ↓
Uploading...
       ↓
Upload complete
       ↓
Processing...
```

Reuse existing upload-progress components where possible.

---

## 13. Failure Handling

Handle at least:

- microphone permission denial
- unsupported browser
- missing microphone
- MediaRecorder failure
- empty recording
- upload failure
- backend processing failure

For recording errors, clean up the MediaStream and reset safely. Do not expose technical stack traces to users.

---

## 14. Cleanup

Cleanup is mandatory on stop, error, component unmount, meeting navigation, and cancellation where supported.

Ensure:

- microphone tracks stop
- MediaRecorder is stopped
- timers are cleared
- event listeners are released
- stale chunks are cleared where appropriate
- object URLs are revoked
- no state updates occur after unmount

After stopping, the browser should no longer indicate active microphone use by EchoTask.

---

## 15. Meeting Page Integration

Before changing UI:

1. inspect the existing meeting page
2. inspect existing audio/upload components
3. determine the correct location for recording
4. preserve information hierarchy
5. reuse existing design components

The feature should present recording as a natural second method of providing meeting audio.

---

## 16. Responsive and Visual Requirements

Follow the existing EchoTask design system and support desktop, tablet, mobile, dark mode, and light mode.

The recorder must not cause horizontal scrolling, overflow its parent, obscure meeting controls, or introduce an unrelated visual style.

Use existing shadcn/ui, Tailwind, Lucide, Framer Motion, spacing, radius, and typography conventions where already established.

Do not redesign the entire meeting page.

---

## 17. API / Data Model Impact

Preferred outcome: no new backend API if the current upload endpoint already accepts the browser-generated File.

Do not change the Meeting model solely for browser recording if current fields already represent the artifact, including where applicable:

```text
storage_path
original_filename
mime_type
file_size
duration_seconds
upload_status
processing_status
```

Introduce backend changes only if the audit proves they are necessary.

---

## 18. Dependencies

Use existing project capabilities where possible:

- Next.js 15
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide
- existing upload client
- browser MediaRecorder API
- browser MediaDevices API

Do not introduce a third-party recording library unless the audit proves native browser APIs cannot satisfy the requirements.

No new Python dependency should normally be required.

---

## 19. Dependency File Updates

Before adding a dependency:

1. confirm whether an existing dependency already provides the requirement
2. confirm whether native browser APIs are insufficient
3. document why a new dependency is needed

Do not add speculative libraries. Do not remove existing requirements files.

If a backend dependency is genuinely required, update the existing requirements/uv workflow rather than replacing it.

---

## 20. Implementation Strategy

### Phase 1 — Audit

Complete the Current Implementation Audit first and report:

```text
Current status:
Evidence:
Existing components:
Existing backend support:
Missing pieces:
Incorrect pieces:
Recommended implementation scope:
```

Do not start coding until the existing implementation has been mapped.

### Phase 2 — Recording Foundation

If missing or incomplete, implement only the browser capability and lifecycle required for reliable recording.

### Phase 3 — Meeting UI

Integrate the recorder into the existing meeting experience without duplicating the current upload UI.

### Phase 4 — Upload Integration

Connect the final recording File to the existing upload mechanism.

### Phase 5 — End-to-End Verification

Verify:

```text
Start recording
      ↓
Record audio
      ↓
Pause/resume
      ↓
Stop
      ↓
File created
      ↓
Upload succeeds
      ↓
File stored
      ↓
Meeting processing begins
      ↓
Existing transcription pipeline
```

Only the recording/upload boundary is newly owned by this unit. Downstream transcription and AI remain the existing pipeline.

---

## 21. Security and Permissions

Only a user who can access the meeting should be able to start a recording for it.

The backend remains authoritative for meeting ownership and upload authorization. Do not trust a frontend meeting ID as proof of permission. Do not bypass existing authentication.

Microphone permission remains controlled by the browser.

---

## 22. Testing Strategy

### Unit-Level Tests

Where frontend test infrastructure supports browser/media mocking, test capability detection, state transitions, permission errors, start, pause, resume, stop, empty recording handling, Blob/File generation, and cleanup.

### Integration Tests

Verify:

```text
Recorder
 ↓
Completed File
 ↓
Existing upload client
```

The upload must use the same endpoint/contract as manually uploaded meeting audio.

### Manual Browser Tests

At minimum test a current Chromium-based browser on the Windows development environment with real microphone input.

Where practical, test additional supported browsers.

---

## 23. Verification Checklist

### Current Implementation

- [ ] Existing recording implementation inspected.
- [ ] Existing upload implementation inspected.
- [ ] Current recording status classified.
- [ ] Missing/partial/incorrect functionality documented.
- [ ] No duplicate implementation created unnecessarily.

### Recording

- [ ] Microphone permission works.
- [ ] Start works.
- [ ] Pause works.
- [ ] Resume works.
- [ ] Stop works.
- [ ] Timer works.
- [ ] Blob is created.
- [ ] File is created where required.
- [ ] File size is non-zero for a valid recording.
- [ ] MIME type is compatible with backend validation.

### Cleanup

- [ ] Microphone stops after recording.
- [ ] Timers stop.
- [ ] MediaRecorder is released.
- [ ] Object URLs are cleaned up.
- [ ] Unmount does not leave an active microphone.

### Upload

- [ ] Recorded File reaches the existing upload endpoint.
- [ ] Meeting ownership is still enforced.
- [ ] Existing upload validation works.
- [ ] File is stored using the existing storage mechanism.
- [ ] Existing Meeting metadata is persisted.
- [ ] Existing Celery processing begins.

### Existing Pipeline

- [ ] Manual audio uploads still work.
- [ ] Celery receives processing tasks.
- [ ] Existing transcription pipeline remains unchanged.
- [ ] Existing AI pipeline remains unchanged.

### UX

- [ ] Recording state is clear.
- [ ] Errors are understandable.
- [ ] Upload progress is visible.
- [ ] Dark mode works.
- [ ] Light mode works.
- [ ] Mobile layout works.
- [ ] No horizontal overflow occurs.

---

## 24. Documentation Updates

After implementation, update all affected documentation before marking the unit complete.

At minimum, inspect and update where relevant:

- `architecture.md`
- `processing-pipeline.md`
- `api-specification.md` only where the existing API is actually used/documented
- `testing-specification.md`
- `code-standards.md`
- frontend/component documentation if present
- relevant project overview documentation

Document the actual implemented flow:

```text
Browser Microphone
      ↓
MediaRecorder
      ↓
Audio File
      ↓
Existing Upload API
      ↓
Filesystem Storage
      ↓
Celery
      ↓
AssemblyAI
      ↓
AI Insight Pipeline
```

Do not document functionality that was not implemented.

---

## 25. Architectural Updates

If the audit confirms this capability is new, document this architectural boundary:

> EchoTask supports browser-based meeting recording as an alternate audio-ingestion path. The browser produces a completed audio artifact, which is submitted through the existing meeting upload workflow. Recording capture remains a frontend responsibility; persistence and processing remain backend responsibilities.

Also document that the recorder does not own transcription, AI analysis, task generation, or notifications.

If the audit discovers an existing architecture that already implements this boundary, update documentation only where documentation is inaccurate.

---

## 26. Completion Criteria

This unit is complete only when:

1. The Current Implementation Audit has been completed.
2. Actual implementation status is documented.
3. Missing functionality has been implemented without duplicating existing functionality.
4. An authorized user can start recording from an EchoTask meeting.
5. Microphone permission is handled correctly.
6. A valid recording can be created.
7. Pause/resume works correctly where supported.
8. Stop produces a valid audio File.
9. Resources are released correctly.
10. The completed File enters the existing upload workflow.
11. Existing upload functionality remains intact.
12. Existing storage behavior remains intact unless an audit-supported change is required.
13. Existing Celery processing remains intact.
14. Existing AssemblyAI transcription remains intact.
15. Existing AI insight processing remains intact.
16. The feature works on supported desktop/mobile layouts.
17. No unnecessary dependencies are introduced.
18. Relevant documentation is updated.
19. Verification is completed using real browser microphone input.
20. Changes remain within scope.

---

## 27. Handoff / Relationship to Subsequent Work

This feature should produce one stable capability:

```text
Meeting
   ↓
Browser Recording
   ↓
Audio File
   ↓
Existing Upload Pipeline
```

It must hand off to the existing processing system rather than introducing another processing architecture.

Future capabilities such as real-time transcription remain separate.

---

## 28. Agent Working Rules

Before implementation:

- inspect first
- classify current state
- identify exact files/components
- identify reusable functionality
- confirm the existing upload contract
- do not assume earlier specifications were implemented

During implementation:

- make the smallest changes necessary
- preserve existing upload behavior
- preserve existing meeting behavior
- avoid backend changes unless the audit proves they are necessary
- do not rewrite working functionality
- do not add speculative dependencies
- do not change transcription or AI architecture

After implementation:

- test with real microphone input
- verify the resulting File
- verify upload
- verify storage
- verify existing processing begins
- verify existing manual upload still works
- inspect for microphone/resource leaks
- update documentation
- report exactly what already existed, what was missing, and what was changed

---

## 29. Final Agent Report

At the end of implementation, provide:

### Current Implementation Status

```text
NOT IMPLEMENTED
PARTIALLY IMPLEMENTED
FULLY IMPLEMENTED
IMPLEMENTED BUT INCOMPLETE/INCORRECT
```

### Existing Functionality Found

List relevant existing components, services, endpoints, and behaviors.

### Changes Made

List exact files, components, functions/hooks, and the purpose of each change.

### Existing Functionality Reused

Explain what was reused rather than recreated.

### Verification

Report browser tested, recording tested, upload tested, processing handoff tested, manual-upload regression tested, and cleanup/resource testing performed.

### Remaining Limitations

Clearly identify anything intentionally deferred.

### Final Verdict

Use exactly one:

**FULLY IMPLEMENTED**

**PARTIALLY IMPLEMENTED**

**NOT IMPLEMENTED**

The verdict must reflect the actual repository state and verification results, not only the intended design.
