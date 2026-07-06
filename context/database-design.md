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

Users → Meetings → TranscriptSegments → MeetingInsights → Tasks → TaskAssignments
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

## 3.3 TranscriptSegments

Stores structured transcript data with timestamps.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| meeting_id | FK (Meetings) | Related meeting |
| speaker_label | string | Speaker identifier |
| content | text | Spoken text |
| start_time | float | Start timestamp |
| end_time | float | End timestamp |

---

## 3.4 MeetingInsights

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

## 3.5 Tasks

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

## 3.6 TaskAssignments

Tracks assignment history and changes.

| Field | Type | Description |
|------|------|-------------|
| id | UUID | Primary key |
| task_id | FK (Tasks) | Related task |
| user_id | FK (Users) | Assigned user |
| assigned_at | timestamp | Assignment time |

---

## 3.7 Notifications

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
- A Meeting has many TranscriptSegments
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
- TranscriptSegments must belong to one meeting only
- AI-generated data must be validated before insertion

---

## 6. Indexing Strategy

To optimize performance:

- Index `meeting_id` in all related tables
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
3. TranscriptSegments are generated
4. AI processes transcript
5. MeetingInsights and Tasks are created
6. Notifications are sent
7. Meeting becomes read-only (immutable state)

---

## 10. Summary

The EchoTask database is designed around a strict meeting-centric model where:

- Meetings generate all downstream data
- Tasks are fully traceable to conversation
- AI outputs are structured, validated, and stored safely
- No orphan or standalone data entities exist
```

---


