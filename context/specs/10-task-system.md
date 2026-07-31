# Unit 10 — Task System (AI-Generated Tasks)

Read `context/AGENTS.md` before starting

## Goal

Build the core task management system that converts validated AI-generated action items from meetings into persistent, traceable tasks linked to meetings and transcript segments.

The feature will allow users to view, manage, and track automatically generated meeting tasks while preserving the connection between each task, its originating discussion, assigned user, and deadline.

---

# Design

## 1. Feature Overview

The Task System extends EchoTask from an AI analysis platform into an execution platform.

The workflow becomes:

```

Meeting
|
|
Transcript
|
|
Gemini AI Extraction
|
|
Validation Layer
|
|
Task Creation
|
|
User Dashboard

```

Tasks are not manually created as standalone objects.

Every task must contain:

- originating meeting
- transcript reference
- task description
- status
- ownership information
- optional deadline
- AI confidence score

---

# 2. User Experience Design

## Task Dashboard

The task dashboard provides users with a centralized view of all generated action items.

Layout:

```

---

My Tasks

---

Task                     Status       Due Date

Complete API testing     TODO         20 July

Prepare documentation    IN PROGRESS  25 July

Review database schema   DONE         -

---

```

---

## Task Card Design

Each task card displays:

```

---

Task Title

Description

Meeting:
Weekly Engineering Meeting

Assigned To:
John Smith

Deadline:
25 July 2026

Status:
IN_PROGRESS

AI Confidence:
92%

[View Transcript]

---

```

---

# 3. Task Status System

Tasks follow a controlled lifecycle.

Available states:

```

TODO
|
|
IN_PROGRESS
|
|
DONE

```

Additional state:

```

BLOCKED

```

---

Status rules:

### TODO

Default state when AI creates a task.

---

### IN_PROGRESS

User has started working on the task.

---

### DONE

Task has been completed.

---

### BLOCKED

Task cannot continue because of dependency or issue.

---

# 4. Implementation

# 4.1 Backend Task Application

Create a dedicated Django application:

```

backend/
└── apps/
└── tasks/
├── models.py
├── serializers.py
├── views.py
├── urls.py
├── services.py
└── validators.py

````

Responsibilities:

- Task database model
- Task API endpoints
- AI extraction handling
- Permission checks
- Status updates

---

# 4.2 Task Database Model

Create Task model.

Example:

```python
class Task(models.Model):

    meeting = models.ForeignKey(
        Meeting,
        on_delete=models.CASCADE
    )

    transcript_segment = models.ForeignKey(
        TranscriptSegment,
        on_delete=models.PROTECT
    )

    title = models.CharField(
        max_length=255
    )

    description = models.TextField(
        blank=True
    )

    assigned_user = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL
    )

    deadline = models.DateTimeField(
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        default="TODO"
    )

    confidence_score = models.FloatField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )
````

---

# 4.3 Database Constraints

The following constraints are required.

## Task Ownership

Every task must belong to:

```
Meeting
```

No orphan tasks allowed.

---

## Transcript Traceability

Every task must reference:

```
TranscriptSegment
```

This allows:

```
Task
 |
 |
Transcript timestamp
 |
 |
Original conversation
```

---

## AI Confidence

Every AI-generated task must store:

```
confidence_score
```

Example:

```
0.94
```

Represents:

```
94%
```

---

# 4.4 AI Task Extraction Pipeline

Unit 10 connects Unit 8 Gemini output to the Task system.

Pipeline:

```
Transcript
    |
    |
Gemini AI
    |
    |
Structured JSON
    |
    |
Pydantic Validation
    |
    |
Task Service
    |
    |
Database
```

---

Expected Gemini output:

```json
{
    "tasks":[
        {
            "title":
            "Prepare deployment documentation",

            "description":
            "Create deployment instructions",

            "owner":
            "user_id",

            "deadline":
            "2026-07-20",

            "transcript_segment_id":
            42,

            "timestamp":
            "00:25:40",

            "confidence":
            0.92
        }
    ]
}
```

---

# 4.5 Task Validation Layer

Before creating database records:

Validate:

* required title exists
* `transcript_segment_id` exists and resolves to a `TranscriptSegment`
* meeting exists
* confidence score exists
* assigned user exists if provided

**TranscriptSegment FK resolution**: The `transcript_segment_id` field in the Gemini payload is the stable primary key of the `TranscriptSegment` record. During validation, the task service looks up `TranscriptSegment.objects.get(id=payload.transcript_segment_id, transcript__meeting=meeting)`. If the segment does not exist or belongs to a different meeting, the task is rejected.

**Collision handling**: Multiple Gemini tasks may reference the same `transcript_segment_id`. Each task creates a separate `Task` record; they are not merged. The `(meeting, transcript_segment_id)` pair is not unique — only `transcript_segment_id` itself is validated for existence. If a `transcript_segment_id` is ambiguous (multiple segments with same timestamp within one transcript), the `transcript_segment_id` primary key always resolves uniquely because each `TranscriptSegment` has a unique `id`.

Invalid output:

```
Gemini
 |
 X
 |
Database
```

Valid output:

```
Gemini
 |
 Validation
 |
 Database
```

---

# 4.6 Task Service Layer

Business logic must live inside:

```
services.py
```

Not inside views.

Example responsibilities:

```python
create_tasks_from_ai_output()

validate_task_data()

assign_task_owner()

update_task_status()
```

---

# 4.7 Task API

Create REST endpoints.

Base:

```
/api/tasks/
```

---

## Get User Tasks

```
GET /api/tasks/
```

Returns:

* assigned tasks
* owned meetings
* status information

---

## Get Meeting Tasks

```
GET /api/meetings/{id}/tasks/
```

Returns all tasks generated from a meeting.

---

## Update Task Status

```
PATCH /api/tasks/{id}/
```

Example:

```json
{
    "status":"DONE"
}
```

---

## View Transcript Source

```
GET /api/tasks/{id}/source/
```

Returns:

* transcript segment
* timestamp
* original text

---

# 4.8 Permissions

Rules:

## Member

Can:

* view assigned tasks
* update own task status

Cannot:

* modify other users' tasks

---

## Admin

Can:

* view all tasks
* reassign tasks
* modify task ownership

---

# 4.9 Frontend Task Dashboard

Create:

```
frontend/
└── components/
    └── tasks/
        ├── TaskDashboard.tsx
        ├── TaskCard.tsx
        ├── TaskStatusBadge.tsx
        ├── DeadlineDisplay.tsx
        └── ConfidenceIndicator.tsx
```

---

# 4.10 Task API Integration

Create:

```
frontend/services/task.service.ts
```

Responsibilities:

* fetch tasks
* update status
* retrieve transcript references

---

Example:

```typescript
getTasks()

updateTaskStatus()

getTaskSource()
```

---

# 4.11 Task Dashboard Features

The dashboard supports:

## Filtering

By:

* status
* deadline
* meeting
* assigned user

---

## Sorting

Options:

* newest
* deadline
* confidence score

---

## Search

Search:

* task title
* meeting name
* transcript content

---

# 4.12 Transcript Linking

Every task should provide:

```
View Source
```

When clicked:

```
Task
 |
 |
Transcript Segment
 |
 |
Highlighted Conversation
```

Example:

```
Task:

Prepare deployment guide


Source:

00:25:40

"We need documentation before release"
```

---

# Dependencies

## Backend Dependencies

No new major dependencies required.

Existing:

```
Django
Django REST Framework
PostgreSQL
Celery
Redis
Pydantic
```

---

## Frontend Dependencies

Existing Unit 2 dependencies:

```
Next.js 15
React
Tailwind CSS
shadcn/ui
```

---

Recommended additions:

### TanStack Query

```bash
npm install @tanstack/react-query
```

Purpose:

* API state management
* caching
* loading states

---

### Date Formatting

```bash
npm install date-fns
```

Purpose:

* deadline formatting
* relative dates

---

### Icons

```bash
npm install lucide-react
```

Purpose:

* task icons
* status indicators

---

# Verification Checklist

## Database Verification

* [ ] Task table created successfully
* [ ] Every task requires a meeting
* [ ] Every task requires transcript reference
* [ ] Confidence score stored correctly

---

## AI Pipeline Verification

* [ ] Gemini generates task JSON
* [ ] Invalid AI output is rejected
* [ ] Valid output creates tasks
* [ ] Duplicate tasks are prevented

---

## API Verification

* [ ] User can retrieve tasks
* [ ] Meeting tasks endpoint works
* [ ] Status updates work
* [ ] Permission rules enforced

---

## Frontend Verification

* [ ] Task dashboard displays tasks
* [ ] Task cards show required information
* [ ] Status updates work
* [ ] Confidence indicators display
* [ ] Transcript source navigation works

---

## Architecture Verification

* [ ] Frontend contains no business logic
* [ ] AI does not directly write to database
* [ ] Task creation happens through service layer
* [ ] Existing Unit 8 AI pipeline remains unchanged

---

# Final Visible Result

After completing Unit 10:

A completed meeting automatically produces actionable tasks.

Example:

```
Meeting:
Weekly Engineering Discussion


Generated Tasks:

✓ Prepare deployment documentation
  Owner: Sarah
  Deadline: 20 July
  Confidence: 94%
  Source: 00:25:40


✓ Review database migration
  Owner: John
  Deadline: 22 July
  Confidence: 87%
  Source: 00:31:12
```

EchoTask now transforms:

```
Conversation
      ↓
AI Understanding
      ↓
Validated Tasks
      ↓
Assigned Execution
```

creating a complete meeting-to-action workflow.

```
```
