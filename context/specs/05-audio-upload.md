# Unit 5 — Audio Upload + Meeting Session Storage

Read `context/AGENTS.md` before starting

## Goal

Implement the complete audio upload pipeline for meetings. Users must be able to upload an audio recording to an existing meeting, have it securely stored on the server filesystem, linked to the meeting record, validated before persistence, and automatically queued for AI processing.

The completed unit should produce a fully functional upload experience, including upload progress, validation feedback, processing status indicators, and backend integration with the Celery processing pipeline.

---

# Design

## User Experience

The audio upload experience should feel modern, responsive, and trustworthy.

The upload interface should be integrated into the Meeting Details page rather than presented as a standalone page.

The upload area should use a large drag-and-drop zone with support for manual file selection.

After upload, the interface transitions into a processing card displaying:

- Upload complete
- File information
- Processing status
- Current pipeline stage
- Estimated next step

Users should immediately understand that the meeting is progressing through an AI pipeline rather than simply uploading a file.

---

## Visual Components

The Meeting Details page should now contain:

- Meeting header
- Meeting metadata
- Upload status badge
- Drag & Drop Upload Area
- Upload progress indicator
- Uploaded file card
- Processing timeline
- Current processing stage
- Processing status indicator
- Future transcript placeholder
- Future AI insights placeholder

The UI must continue using the design language established by the landing page and dashboard mockups.

---

## Processing States

The upload component must visually support the following states.

| State | Description |
|---------|------------|
| Idle | Waiting for upload |
| Dragging | Drag-over feedback |
| Uploading | File transferring |
| Uploaded | File stored successfully |
| Queued | Waiting for worker |
| Transcribing | Whisper processing |
| ANALYZING | Gemini analysis |
| Completed | Ready for transcript |
| Failed | Processing error |

State transitions should be animated using subtle Framer Motion transitions.

---

# Implementation

## 1. Backend

### Django Meeting Model

Extend the Meeting model with upload metadata.

Required fields:

- original_filename
- storage_path
- mime_type
- file_size
- duration_seconds
- upload_status
- processing_status
- uploaded_at
- processing_started_at
- processing_completed_at
- processing_error

Meeting ownership rules established in Unit 4 remain enforced.

---

## 2. File Storage

### Development

During development Django will use:

```
backend/media/
```

Configure:

- MEDIA_ROOT
- MEDIA_URL

Uploaded files should never be committed to Git.

The media directory must be ignored.

---

### Production

Production uses the university Linux server filesystem.

Example structure:

```
storage/

    meetings/

        2026/

            07/

                meeting-id/

                    original_audio.wav

                    processed_audio.wav

                    transcript.json

                    summary.md
```

Only filesystem paths are stored inside PostgreSQL.

---

## 3. Upload Validation

Validate before storage.

Supported formats:

- mp3
- wav
- m4a
- mp4
- webm

Reject unsupported formats.

Maximum upload size:

250 MB

Reject corrupted files.

Reject empty files.

Sanitize filenames.

Generate unique filenames.

Never trust client MIME types.

Determine file type server-side.

---

## 4. Upload API

Create endpoint:

```
POST /api/v1/meetings/{meeting_id}/upload/
```

Multipart request.

Responsibilities:

- authenticate user
- verify ownership
- validate upload
- store file
- update meeting
- enqueue Celery task
- return processing state

---

## 5. Celery Integration

Successful uploads immediately enqueue a processing task.

Pipeline:

```
Upload

↓

Validation

↓

Filesystem Storage

↓

Meeting Update

↓

Celery Queue

↓

Whisper

↓

Transcript Validation

↓

Gemini

↓

Meeting Intelligence

↓

Persistence

↓

Notifications
```

Workers should never directly manipulate frontend state.

---

## 6. Processing Status Management

Processing status values:

- UPLOADED
- QUEUED
- TRANSCRIBING
- ANALYZING
- COMPLETED
- FAILED

The frontend polls the meeting endpoint until processing completes.

Future units may replace polling with WebSockets or Server-Sent Events.

---

## 7. Frontend

Implement within the authenticated dashboard.

New components:

```
components/

    meetings/

        AudioUploadCard.tsx

        UploadDropzone.tsx

        UploadProgress.tsx

        ProcessingTimeline.tsx

        FileInformation.tsx

        ProcessingStatusBadge.tsx
```

Each component should have a single responsibility.

---

## 8. UI Behaviour

Users should be able to:

- Drag audio
- Browse files
- Cancel upload before completion
- Retry failed uploads
- View upload progress
- View processing stage
- View processing errors

After successful upload:

Replace upload area with:

- uploaded file
- processing timeline
- waiting message

---

## 9. Error Handling

Display friendly errors.

Examples:

Unsupported format

File exceeds limit

Upload interrupted

Storage unavailable

Permission denied

Processing failed

Never expose backend stack traces.

---

## 10. Security

Require authentication.

Require meeting ownership.

Validate permissions before upload.

Sanitize filenames.

Prevent directory traversal.

Limit upload rate.

Reject executable files.

Never expose storage paths publicly.

---

# Dependencies

## Backend

Install:

```
python-magic
mutagen
django-filter
Pillow
```

Continue using:

- Django REST Framework
- Celery
- Redis
- PostgreSQL

---

## Frontend

Install:

```
react-dropzone
axios
framer-motion
sonner
```

Continue using:

- shadcn/ui
- Tailwind CSS
- Lucide React
- TanStack Query

---

# Verification Checklist

## Backend

- Meeting migration succeeds
- Upload endpoint created
- Authentication enforced
- Ownership enforced
- Upload validation passes
- Files stored correctly
- Database updated
- Celery task queued
- Worker processes task
- Processing status updated

---

## Frontend

- Drag-and-drop works
- Manual selection works
- Progress indicator updates
- Processing timeline visible
- Error states render correctly
- Upload success renders correctly
- Dark mode supported
- Mobile responsive

---

## Integration

- File linked to meeting
- Processing begins automatically
- Worker starts successfully
- Redis queue receives job
- Database reflects current processing state
- Uploaded files stored in correct location
- API returns expected responses

---

# Documentation Updates

Completion of this unit **requires** updating the following documentation before the unit is considered complete.

---

## architecture.md

Update:

### Storage Model

Document:

- Development storage using `MEDIA_ROOT`
- Production storage on the university server filesystem
- Permanent meeting file hierarchy

Update the processing architecture to:

```
Audio Upload

↓

Validation

↓

Filesystem Storage

↓

Meeting Record Update

↓

Celery Queue

↓

Whisper

↓

Transcript Validation

↓

Gemini Intelligence

↓

Persistence

↓

Notifications
```

Update Worker Responsibilities to include:

- upload validation
- file integrity verification
- processing state updates
- temporary file cleanup

---

## database-design.md

Extend the Meeting table with:

- original_filename
- storage_path
- mime_type
- file_size
- duration_seconds
- upload_status
- processing_status
- uploaded_at
- processing_started_at
- processing_completed_at
- processing_error

Document indexes for processing status.

---

## ai-pipeline.md

Replace the ingestion stage with the finalized upload workflow.

Document:

- upload validation
- storage
- queueing
- retry strategy
- processing lifecycle
- failure handling

---

## code-standards.md

Update:

### Storage Standards

Add permanent rules:

- Files are stored only through storage services.
- Views never manipulate files directly.
- Only file paths are persisted.
- Uploaded filenames are sanitized.
- Unique filenames are generated.
- Files are validated before persistence.

### API Standards

Add:

- Multipart uploads only.
- Upload validation precedes database writes.
- Upload endpoints enforce authentication and ownership.

---

## api-specification.md *(when created)*

Add:

```
POST /api/v1/meetings/{meeting_id}/upload/
```

Include:

- request schema
- multipart specification
- validation rules
- success responses
- error responses

---

## processing-pipeline.md *(when created)*

Document:

- upload lifecycle
- queue lifecycle
- retry policy
- worker responsibilities
- processing state transitions

---

## testing-specification.md *(when created)*

Add automated tests for:

- unsupported formats
- oversized uploads
- corrupted files
- duplicate uploads
- interrupted uploads
- worker processing
- retry handling
- cleanup logic
- permission enforcement

---

# Completion Criteria

This unit is considered complete only when:

- All verification checklist items pass.
- Audio uploads function end-to-end.
- Files are securely stored.
- Celery workers automatically begin processing.
- Meeting processing status updates correctly.
- All required documentation listed above has been updated and committed alongside the implementation.