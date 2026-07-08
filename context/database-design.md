# Database Design — EchoTask

This document defines the database structure for EchoTask, a meeting-centric AI system that transforms meeting audio into structured tasks, decisions, and organizational intelligence.

The database is built on PostgreSQL and accessed exclusively through the Django backend and Celery workers.

---

## 1. Core Design Principles

- Meetings are the **primary source of truth**
- All tasks and insights must originate from a meeting
- No standalone tasks exist outside meeting context
- All AI-generated outputs must be traceable
- Data integrity is enforced at the database level
- Soft deletion is preferred for critical records

---

## 2. Entity Relationship Overview

```

Users → Meetings → Transcript → TranscriptSegments → MeetingInsights → Tasks → TaskAssignments
↓
Notifications

```

---

## 3. Tables

---

## 3.1 Users

Stores application users.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| name | string | Full name |
| email | string | Unique email |
| password_hash | string | Encrypted password |
| role | enum | admin / member |
| created_at | timestamp | Account creation |
| updated_at | timestamp | Last update |

---

## 3.2 Meetings

Represents a single meeting session.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| title | string | Meeting title |
| owner_id | FK (Users) | Meeting creator |
| status | enum | active / processing / completed |
| started_at | timestamp | Start time |
| ended_at | timestamp | End time |
| audio_file_path | string | Path to stored audio file |
| transcript_status | enum | pending / completed / failed |
| created_at | timestamp | Created time |

---

## 3.3 Transcript

Stores metadata for a single transcription run of a meeting.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| meeting_id | FK (Meetings) | Related meeting |
| status | enum | queued / transcribing / completed / failed |
| language | string | Detected language code (e.g. "en") |
| detected_language_probability | float | Confidence in language detection |
| whisper_model | string | Whisper model used (e.g. "small") |
| transcription_version | int | Version number of the transcription |
| duration_seconds | float | Total duration of transcribed audio |
| processing_started_at | timestamp | When transcription began |
| processing_completed_at | timestamp | When transcription finished |
| processing_duration_seconds | float | Wall-clock processing time |
| average_confidence | float | Average confidence across all segments |
| raw_whisper_output_path | string | Path to raw Whisper JSON output |
| created_at | timestamp | Record creation time |
| updated_at | timestamp | Last update time |

---

## 3.4 TranscriptSegment

Stores structured transcript data with timestamps.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| transcript_id | FK (Transcript) | Related transcript |
| segment_index | int | Chronological order within transcript |
| speaker_label | string | Speaker identifier (default: "Speaker Unknown") |
| text | text | Spoken text |
| start_time | float | Start timestamp (seconds) |
| end_time | float | End timestamp (seconds) |
| confidence | float | Per-segment confidence score |
| created_at | timestamp | Record creation time |

---

## 3.5 MeetingInsights

AI-generated structured understanding of meetings.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| meeting_id | FK (Meetings) | Related meeting |
| summary | text | Meeting summary |
| decisions | jsonb | List of decisions |
| risks | jsonb | Identified risks |
| questions | jsonb | Open questions |
| confidence_score | float | AI confidence level |
| created_at | timestamp | Generated time |

---

## 3.6 Tasks

Represents actionable items extracted from meetings.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| meeting_id | FK (Meetings) | Source meeting |
| title | string | Task description |
| description | text | Optional details |
| owner_id | FK (Users, nullable) | Assigned user |
| deadline | timestamp | Due date |
| status | enum | pending / in_progress / completed |
| transcript_reference | FK (TranscriptSegments) | Source text |
| confidence_score | float | AI confidence |
| created_at | timestamp | Creation time |

---

## 3.7 TaskAssignments

Tracks assignment history and changes.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| task_id | FK (Tasks) | Related task |
| user_id | FK (Users) | Assigned user |
| assigned_at | timestamp | Assignment time |

---

## 3.8 Notifications

System notifications for users.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| user_id | FK (Users) | Recipient |
| type | string | email / in-app |
| message | text | Notification content |
| is_read | boolean | Read status |
| created_at | timestamp | Sent time |

---

## 4. Relationships

### Key Relationships

- A User can own many Meetings
- A Meeting has one or more Transcripts
- A Transcript has many TranscriptSegments
- A Meeting generates one or more MeetingInsights
- A Meeting generates many Tasks
- A Task belongs to exactly one Meeting
- A Task may have one assigned User
- Tasks reference TranscriptSegments for traceability
- Users receive many Notifications

---

## 5. Constraints

- Every Task MUST reference a Meeting
- Every Task MUST reference a TranscriptSegment
- Meetings cannot exist without an owner
- Tasks without meeting reference are invalid
- Transcript must belong to one meeting only
- TranscriptSegments must belong to one transcript only
- AI-generated data must be validated before insertion

---

## 6. Indexing Strategy

To optimize performance:

- Index `meeting_id` in Transcript, MeetingInsights, Tasks tables
- Index `transcript_id` in TranscriptSegments
- Index `user_id` in Tasks and Notifications
- Index `created_at` for time-based queries
- Full-text index on:
  - TranscriptSegments.content
  - MeetingInsights.summary

---

## 7. AI Data Storage Strategy

AI-generated fields are stored in structured format:

- JSONB used for:
  - decisions
  - risks
  - questions
- Confidence scores stored as float (0.0 – 1.0)
- Raw AI responses are NEVER stored directly
- Only validated outputs are persisted

---

## 8. Storage Rules

- Audio files are NOT stored in database
- Only file paths are stored in Meetings table
- Transcript is stored as structured segments, not raw blob
- AI outputs must always reference a meeting

---

## 9. Data Lifecycle

1. Meeting is created
2. Audio is uploaded
3. Audio is queued for transcription
4. Celery worker normalizes audio
5. faster-whisper generates transcript
6. Raw Whisper JSON is saved to filesystem
7. Transcript record is created
8. TranscriptSegments are persisted
9. Meeting status set to AI_PENDING
10. AI processes transcript
11. MeetingInsights and Tasks are created
12. Notifications are sent
13. Meeting becomes read-only (immutable state)

---

## 10. Summary

The EchoTask database is designed around a strict meeting-centric model where:

- Meetings generate all downstream data
- Tasks are fully traceable to conversation
- AI outputs are structured, validated, and stored safely
- No orphan or standalone data entities exist
```

---


