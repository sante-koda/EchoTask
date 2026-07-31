# Unit 12 — Notifications System Specification

Read `context/AGENTS.md` before starting

## Goal

Implement an event-driven notification system that automatically informs users about important EchoTask events including task assignments, approaching deadlines, overdue tasks, and completed AI meeting processing.

The system will introduce asynchronous notification processing using Celery while supporting both in-app notifications stored in PostgreSQL and email notifications delivered through Django's email framework.

---

# Design

# 1. Notification Architecture

EchoTask notifications follow an event-driven architecture:

```
System Event
     |
     ↓
Notification Trigger
     |
     ↓
Celery Queue
     |
     ↓
Notification Worker
     |
     ├── In-App Notification
     |
     └── Email Notification
```

The application should never send notifications directly inside API views.

Instead:

```
Django Business Logic
        |
        ↓
Create Notification Event
        |
        ↓
Celery Worker
        |
        ↓
Deliver Notification
```

This keeps API responses fast and prevents email delays from blocking user actions.

---

# 2. Notification Types

EchoTask supports the following notification categories:

## Task Notifications

Triggered when:

- AI creates a new task
- A task is assigned to a user
- A task assignment changes
- A task deadline approaches
- A task becomes overdue
- A task is completed


Example:

```
Title:

New Task Assigned


Message:

You have been assigned:
"Prepare deployment documentation"

Source:

Backend Architecture Meeting
```

---

## Meeting Processing Notifications

Triggered when AI processing completes.

Example:

```
Title:

Meeting Analysis Complete


Message:

Your meeting transcript and AI insights are ready.

Available:

✓ Summary
✓ Tasks
✓ Decisions
✓ Risks
```

---

# 3. Notification User Interface Design

## Notification Center

Location:

```
frontend/components/notifications/
```

The notification center should appear in the application navigation.

Example:

```
--------------------------------

EchoTask

Meetings   Tasks

        🔔 3


--------------------------------
```

---

## Notification Dropdown

Layout:

```
---------------------------------

Notifications


● Task assigned to you

   Prepare API documentation
   5 minutes ago


● Meeting processed

   Sprint Review completed
   20 minutes ago


---------------------------------

View all notifications

---------------------------------
```

---

# 4. Notification States

Each notification has:

```
UNREAD
 |
 ↓
READ
```

Users should be able to:

- View notifications
- Mark notifications as read
- Mark all notifications as read


---

# Implementation

# 1. Backend Notification Application

Create:

```
backend/apps/notifications/
```

Structure:

```
notifications/

├── models.py

├── services.py

├── tasks.py

├── serializers.py

├── views.py

├── urls.py

└── signals.py

```

Responsibilities:

| File | Purpose |
|-|-|
| models.py | Database models |
| services.py | Notification creation logic |
| tasks.py | Celery workers |
| signals.py | Event listeners |
| views.py | API endpoints |

---

# 2. Notification Database Model

Create:

```
Notification
```

Model:

```python
class Notification(models.Model):

    recipient = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )


    notification_type = models.CharField(
        max_length=50
    )


    title = models.CharField(
        max_length=255
    )


    message = models.TextField()


    related_task = models.ForeignKey(
        Task,
        null=True,
        blank=True,
        on_delete=models.SET_NULL
    )


    related_meeting = models.ForeignKey(
        Meeting,
        null=True,
        blank=True,
        on_delete=models.SET_NULL
    )


    is_read = models.BooleanField(
        default=False
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )

```

---

# 3. Notification Event Service

All notification creation must pass through a service layer.

Location:

```
apps/notifications/services.py
```

Example:

```python
def create_notification(
    user,
    title,
    message,
    notification_type
):

    Notification.objects.create(
        recipient=user,
        title=title,
        message=message,
        notification_type=notification_type
    )

```

Business logic should never directly create Notification objects.

---

# 4. Celery Notification Worker

Location:

```
apps/notifications/tasks.py
```

Create asynchronous workers:

```
send_notification()
```

Responsibilities:

- Create database notification
- Send email if enabled
- Handle failures
- Retry failed deliveries

### Idempotency & Deduplication

`send_notification()` must be safe to retry without duplicating deliveries:

- **Idempotency key**: Each notification event is assigned a stable `idempotency_key` derived from `(notification_type, recipient_id, related_task_id, related_meeting_id, created_at)` before the worker executes.
- **Delivery ledger**: Before creating a database notification or sending an email, the worker checks a `NotificationDelivery` ledger table keyed on `idempotency_key`. If a record with `status=delivered` exists, the worker skips all delivery steps and returns immediately.
- **Atomic write**: The database notification creation and the `NotificationDelivery` ledger entry are written in the same transaction. If the transaction fails, neither is persisted, so a retry will not see a partial ledger entry.
- **Email guard**: Email sending is attempted only after the database notification is confirmed created. If the email fails but the DB write succeeded, the retry detects the existing `NotificationDelivery` record, skips DB creation, and retries only the email send.


Example flow:

```
Task Assigned Event

        ↓

Celery Queue

        ↓

Notification Worker

        ↓

Create In-App Notification

        ↓

Send Email

```

---

# 5. Event Triggers

## Trigger 1 — Task Assignment

Source:

```
apps/tasks/
```

Event:

```
Task.assigned_to changed
```

Flow:

```
Task Updated

↓

Detect Assignment Change

↓

Create Notification Event

↓

Celery Worker

↓

Notify User
```

Notification:

```
"You have been assigned a new task"
```

---

# Trigger 2 — Deadline Reminder

A scheduled Celery task checks upcoming deadlines.

Example:

```
Every hour:

Find tasks where:

deadline <= now + 24 hours

AND

status != DONE

```

Send:

```
Reminder:

Task "Prepare report"
is due tomorrow.
```

---

# Trigger 3 — Overdue Tasks

Scheduled worker:

```
Find:

deadline < current time

AND

status != DONE

```

Notification:

```
Task overdue:

Database migration has passed its deadline.
```

---

# Trigger 4 — Meeting Processing Complete

Source:

```
AI processing pipeline
```

Triggered after:

```
Whisper
 ↓
Gemini
 ↓
Validation
 ↓
Database Save
```

Event:

```
MeetingProcessingCompleted
```

Notification:

```
Your meeting analysis is ready.
```

---

# 6. Email Notification System

Use Django email backend.

Configuration:

```
settings.py
```

Environment variables:

```
EMAIL_HOST=
EMAIL_PORT=
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
EMAIL_USE_TLS=
```

Email templates:

Create:

```
templates/emails/

task_assigned.html

deadline_reminder.html

meeting_processed.html

```

---

# 7. Notification API

Create:

```
/api/notifications/
```

---

## List Notifications

```
GET /api/notifications/
```

Returns:

```json
[
 {
  "title":"Task Assigned",
  "message":"Prepare documentation",
  "read":false
 }
]
```

---

## Mark Notification Read

```
PATCH /api/notifications/{id}/read/
```

---

## Mark All Read

```
PATCH /api/notifications/read-all/
```

---

# 8. Frontend Implementation

Location:

```
frontend/components/notifications/
```

Create:

```
NotificationBell.tsx

NotificationDropdown.tsx

NotificationItem.tsx

NotificationPage.tsx

```

---

# Notification Bell

Features:

- Shows unread count
- Opens dropdown
- Refreshes notification list


Example:

```
🔔 5
```

---

# Notification Page

Route:

```
/notifications
```

Displays:

```
--------------------------------

All Notifications


Task Assigned

Prepare API documentation


Meeting Completed

Sprint Review processed


--------------------------------

```

---

# Dependencies

## Backend Dependencies

No new major packages required.

Existing dependencies:

```
Django
Django REST Framework
Celery
Redis
```

---

## Optional Backend Package

For email template rendering:

```
django-email-template
```

Optional only.

Django built-in email support is sufficient.

---

## Frontend Dependencies

Existing:

```
Next.js 15

React

TypeScript

TailwindCSS

shadcn/ui
```

Additional package:

```
date-fns
```

Install:

```bash
pnpm add date-fns
```

Purpose:

- Format notification timestamps
- Display relative times

Example:

```
5 minutes ago
2 hours ago
```

---

# Verification Checklist

## Backend Verification

- [ ] Notification app created
- [ ] Notification model migration succeeds
- [ ] Notifications store correct recipient
- [ ] Notification creation uses service layer
- [ ] Celery worker processes notifications
- [ ] Failed notifications retry correctly
- [ ] Email delivery works
- [ ] Notification events trigger correctly


---

## Task Integration Verification

- [ ] Assigned users receive task notifications
- [ ] Assignment changes create notifications
- [ ] Deadline reminders are generated
- [ ] Overdue reminders are generated
- [ ] Completed tasks stop deadline reminders


---

## Meeting Integration Verification

- [ ] Completed AI processing triggers notification
- [ ] Users receive meeting-ready alerts
- [ ] Notification links open correct meeting


---

## Frontend Verification

- [ ] Notification bell appears in navigation
- [ ] Unread count updates correctly
- [ ] Notification dropdown works
- [ ] Users can mark notifications read
- [ ] Notification history page works


---

## Architecture Verification

- [ ] No notification sending inside API views
- [ ] Celery handles background delivery
- [ ] Redis remains queue broker
- [ ] Django owns notification rules
- [ ] Frontend communicates only through APIs
- [ ] Notification data follows existing access permissions


---

# Unit Completion Result

After completing Unit 12, EchoTask will have a complete event-driven communication layer:

```
Meeting Processing
        |
        ↓
AI Insights Generated
        |
        ↓
Tasks Created
        |
        ↓
Assignments Made
        |
        ↓
Notifications Sent
        |
        ↓
Users Execute Work
```

Users are now automatically informed about important workflow events without manually checking the system.