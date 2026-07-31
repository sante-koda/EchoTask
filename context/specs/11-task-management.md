# Unit 11 — Task Management System Specification

Read `context/AGENTS.md` before starting

## Goal

Implement the complete task lifecycle management system for EchoTask, allowing users to view, update, assign, and track AI-generated meeting tasks from creation to completion.

The feature will extend Unit 10 by adding task interaction capabilities while preserving EchoTask's core rule that every task must remain linked to its originating meeting and transcript segment.

---

# Design

## 1. User Experience Design

The task management system should provide a clear workflow for users to manage AI-generated action items after meetings.

The UI should focus on:

- Understanding what needs to be done
- Knowing who owns the task
- Tracking progress
- Returning to the exact transcript context where the task originated


The main user experience consists of:

```
Meeting
   ↓
AI Generated Task
   ↓
Task Review
   ↓
Assignment
   ↓
Status Updates
   ↓
Completion
```

---

# 2. Task Dashboard Design

The task dashboard provides a centralized view of all tasks accessible by the user.

## Layout

```
-------------------------------------------------
| Task Dashboard                                |
-------------------------------------------------

Filters:
[Status] [Assigned User] [Meeting] [Deadline]

-------------------------------------------------

Task Card

Title:
Complete database migration

Meeting:
Sprint Planning Meeting

Assigned To:
John Banda

Status:
IN_PROGRESS

Deadline:
15 July 2026

Confidence:
92%

[View Task]

-------------------------------------------------
```

---

## Task Card Information

Each task card displays:

- Task title
- Short description
- Source meeting
- Assigned user
- Current status
- Deadline
- AI confidence score
- Creation date


---

# 3. Task Detail Page Design

Each task should have a dedicated detail page.

Route:

```
/tasks/[task_id]
```

Example layout:

```
-------------------------------------------------

Complete PostgreSQL Migration

Status:
IN_PROGRESS

Assigned To:
John Banda

Deadline:
15 July 2026


Description:

Migrate production database schema.


Source Meeting:

Backend Architecture Discussion


Transcript Reference:

"John will migrate the database before Friday"


[Jump To Transcript]


Activity History:

Created by AI
Assigned to John
Status changed

-------------------------------------------------
```

---

# 4. Transcript Navigation

Tasks must maintain traceability back to the transcript.

The task detail page provides:

```
Task
 |
 |
 Transcript Segment ID
 |
 |
 Transcript Viewer
 |
 |
 Timestamp Highlight
```

When the user clicks:

```
View Transcript Context
```

the system should:

1. Open the transcript viewer
2. Navigate to the linked timestamp
3. Highlight the original statement
4. Allow playback from that position

This maintains EchoTask's traceability invariant:

> Every task must reference a transcript segment.

---

# Implementation

# 1. Backend Task Lifecycle Extension

Location:

```
backend/apps/tasks/
```

The existing task model from Unit 10 will be extended.

---

## Task Model

Required fields:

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


    assigned_to = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        db_column="assigned_user_id"
    )


    status = models.CharField(
        choices=[
            ("TODO", "Todo"),
            ("IN_PROGRESS", "In Progress"),
            ("DONE", "Completed"),
            ("BLOCKED", "Blocked")
        ]
    )


    deadline = models.DateTimeField(
        null=True,
        blank=True
    )


    confidence_score = models.FloatField()


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    updated_at = models.DateTimeField(
        auto_now=True
    )
```

---

# 2. Task Status Management

Users must be able to update task progress.

Supported states:

```
TODO
 |
 ↓
IN_PROGRESS
 |
 ↓
DONE
```

Alternative path:

```
IN_PROGRESS
 |
 ↓
BLOCKED
```

---

## Status Rules

Members can:

- Change their assigned task status
- Mark tasks completed
- View task history


Admins can:

- Modify any task
- Reassign ownership
- Override status


---

# 3. Assignment Management

Task assignment editing allows authorized users to change ownership.

Supported operations:

```
Current Owner
       |
       ↓
Select User
       |
       ↓
Update Assignment
       |
       ↓
Create Audit Record
```

Rules:

- Only meeting owner/admins can reassign tasks
- Assigned users cannot transfer ownership
- Assignment changes are logged


---

# 4. Task API Implementation

Location:

```
backend/apps/tasks/api/
```

---

## Endpoints

### List Tasks

```
GET /api/tasks/
```

Returns:

- User tasks
- Meeting tasks
- Filtering options


---

### Task Detail

```
GET /api/tasks/{id}/
```

Returns:

```json
{
"id":1,
"title":"Prepare deployment document",
"status":"TODO",
"assigned_to":"John",
"meeting":"Deployment Meeting",
"transcript_segment":45
}
```

---

### Update Status

```
PATCH /api/tasks/{id}/status/
```

Example:

```json
{
"status":"DONE"
}
```

---

### Update Assignment

```
PATCH /api/tasks/{id}/assignment/
```

Example:

```json
{
"assigned_to":5
}
```

---

### Task Activity History

```
GET /api/tasks/{id}/history/
```

Returns:

- status changes
- assignment changes
- timestamps
- users responsible


---

# 5. Audit Trail System

All important task changes must be recorded.

Create:

```
TaskActivity
```

Model:

```python
class TaskActivity(models.Model):

    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE
    )


    action = models.CharField(
        max_length=100
    )


    old_value = models.TextField(
        null=True
    )


    new_value = models.TextField(
        null=True
    )


    performed_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )
```

Examples:

```
Task created by AI

Assigned to:
John Banda

Status changed:

TODO → IN_PROGRESS

```

---

# 6. Frontend Implementation

Location:

```
frontend/app/tasks/
```

---

## Pages

Create:

```
/tasks
```

Task dashboard


```
/tasks/[id]
```

Task details


---

# Components

Create:

```
components/tasks/

TaskCard.tsx

TaskFilters.tsx

TaskStatusBadge.tsx

TaskAssignmentSelector.tsx

TaskTimeline.tsx

TranscriptReference.tsx

```

---

# 7. Task Status UI

Use visual status indicators:

```
TODO
        Waiting

IN_PROGRESS
        Active

BLOCKED
        Needs attention

DONE
        Completed
```

The UI should allow:

- Dropdown status changes
- Immediate API update
- Optimistic UI updates
- Error rollback


---

# 8. Integration With Transcript Viewer

Dependency:

Unit 7


Flow:

```
Task Detail Page

      |
      |
Transcript Segment ID

      |
      ↓

Transcript Viewer

      |
      ↓

Highlighted Segment

      |
      ↓

Audio Playback Position

```

---

# Dependencies

## Backend Dependencies

No new major packages required.

Existing packages:

```
Django
Django REST Framework
django-filter
SimpleJWT
```

---

## Frontend Dependencies

Existing Unit 2 UI dependencies:

```
next
react
typescript
tailwindcss
shadcn/ui
```

Additional recommended package:

```
date-fns
```

Purpose:

- Deadline formatting
- Relative timestamps
- Activity history dates


Install:

```bash
pnpm add date-fns
```

---

## Optional Package

For drag/drop task status movement:

```
@dnd-kit/core
```

Install:

```bash
pnpm add @dnd-kit/core
```

Only implement if a Kanban-style interaction is required.

---

# Verification Checklist

## Backend Verification

- [ ] Task model migration created successfully
- [ ] Tasks remain linked to meetings
- [ ] Tasks remain linked to transcript segments
- [ ] Unauthorized users cannot modify tasks
- [ ] Assigned users can update allowed fields
- [ ] Admins can override permissions
- [ ] Assignment changes create activity records
- [ ] Status changes create activity records
- [ ] API validation prevents invalid states


---

## Frontend Verification

- [ ] Task dashboard loads successfully
- [ ] Users can filter tasks
- [ ] Task detail page displays complete information
- [ ] Status updates work without page refresh
- [ ] Assignment changes update immediately
- [ ] Task history timeline renders correctly
- [ ] Transcript navigation opens correct segment
- [ ] Confidence scores display correctly


---

## System Integration Verification

- [ ] AI-generated tasks from Unit 10 appear automatically
- [ ] Tasks maintain meeting ownership rules
- [ ] Tasks maintain transcript traceability
- [ ] Transcript navigation works with Unit 7
- [ ] No direct frontend database access exists
- [ ] All business logic remains inside Django
- [ ] Task lifecycle works from creation → completion


---

# Unit Completion Result

After completing Unit 11, EchoTask will support the complete AI task lifecycle:

```
Meeting
   ↓
Transcript
   ↓
Gemini AI Extraction
   ↓
Task Creation
   ↓
Assignment
   ↓
Progress Tracking
   ↓
Completion
   ↓
Audit History
```

Users can now move from AI-generated meeting intelligence to fully managed execution workflows.