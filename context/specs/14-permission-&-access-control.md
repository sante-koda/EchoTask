# Unit 14 — Permissions & Access Control Hardening Specification

## Goal

Implement a complete authorization layer that enforces EchoTask access rules across meetings, tasks, transcripts, AI insights, and notifications.

The system will ensure users can only access and modify resources they are permitted to use while maintaining strict backend-controlled security boundaries.

---

# Design

## 1. Security Design Principles

EchoTask follows a **backend-enforced authorization model**.

Authentication answers:

> "Who is this user?"

Authorization answers:

> "What is this user allowed to do?"

The backend is the only trusted source for permission decisions.

The frontend may hide unavailable actions, but it must never be responsible for enforcing security.

---

# 2. Access Control Model

EchoTask uses role-based access control (RBAC) combined with resource ownership rules.

The permission hierarchy:

```
Admin
 |
 |-- Full system access
 |
Member
 |
 |-- Access only owned or shared resources
```

---

# 3. User Roles

## Admin

Permissions:

* View all users
* View all meetings
* Manage any task
* Override task ownership
* Access all AI insights
* Manage system settings

---

## Member

Permissions:

* Create meetings
* View meetings they own
* View meetings they are invited to
* View assigned tasks
* Update owned task status
* Access related transcripts and insights

---

# 4. Resource Ownership Rules

## Meetings

Every meeting has:

```
owner_id
```

Rules:

Creator:

* Full control

Participants:

* View access only

Non-members:

* No access

Example:

```
Meeting A

Owner:
John

Participants:
Mary
David
```

Permissions:

| User  | Access |
| ----- | ------ |
| John  | Full   |
| Mary  | View   |
| David | View   |
| Sarah | Denied |

---

# Tasks

Every task belongs to:

```
meeting_id
assigned_user_id
created_by
```

Rules:

Task creator:

* Edit task details
* Assign users

Assigned user:

* Update status
* Add comments

Other meeting participants:

* View only

Non-meeting users:

* No access

---

# Transcripts

Transcript access follows meeting permissions.

Rules:

If user can access meeting:

```
Meeting Permission
        |
        ↓
Transcript Permission
```

No independent transcript permissions.

---

# AI Insights

AI outputs inherit meeting permissions.

Includes:

* summaries
* decisions
* risks
* questions
* extracted tasks

Rule:

```
AI Insight Permission =
Meeting Permission
```

---

# Implementation

# 1. Django Permission Architecture

Create:

```
backend/apps/core/permissions/
```

Structure:

```
permissions/

├── base.py

├── meeting_permissions.py

├── task_permissions.py

├── insight_permissions.py

└── notification_permissions.py
```

---

# 2. Base Permission Classes

Create reusable permission rules.

### notification_permissions.py

Notifications are user-scoped. Permissions are based solely on the notification's `recipient` field:

| Action | Allowed |
|--------|---------|
| `list` | Own notifications only (filtered to `recipient=request.user`) |
| `mark_read` | Own notification only — `notification.recipient == request.user` |
| `mark_all_read` | Authenticated user (bulk-updates own unread) |
| `delete` | Own notification only — `notification.recipient == request.user` |

API endpoint: `/api/notifications/`

Implementation pattern:

```python
# Queryset-level
Notification.objects.filter(recipient=request.user)

# Object-level
def has_object_permission(self, request, view, obj):
    return obj.recipient == request.user
```

Admins can view and manage all notifications via `request.user.is_staff`.

Example:

```python
class IsAdminOrOwner(BasePermission):

    def has_object_permission(
        self,
        request,
        view,
        obj
    ):
        return (
            request.user.is_staff
            or obj.owner == request.user
            or request.user in obj.participants.all()
        )
```

Purpose:

Avoid duplicate authorization logic.

---

# 3. Meeting Permissions

Create:

```
meeting_permissions.py
```

Rules:

## View Meeting

Allowed:

* Admin
* Owner
* Participant

Logic:

```python
user == meeting.owner
OR
user in meeting.participants.all()
OR
user.is_staff
```

---

## Update Meeting

Allowed:

* Admin
* Owner

Participants cannot modify meeting information.

---

## Delete Meeting

Allowed:

* Admin
* Owner

---

# 4. Task Permissions

Create:

```
task_permissions.py
```

Rules:

## View Task

Allowed:

* Admin
* Meeting owner
* Meeting participants
* Assigned user

---

## Update Task Status

Allowed:

* Assigned user
* Admin

Example:

Allowed:

```
Task:
Complete report

Assigned:
John
```

John can update:

```
TODO → IN_PROGRESS
IN_PROGRESS → DONE
```

---

## Edit Task Assignment

Allowed:

* Admin
* Meeting owner

Members cannot reassign tasks.

---

# 5. DRF Permission Integration

Apply permissions directly to API views.

Example:

```python
class TaskDetailAPIView(APIView):

    permission_classes = [
        IsAuthenticated,
        CanAccessTask
    ]
```

Every protected endpoint must define permissions.

---

# 6. Queryset-Level Security

Object permissions alone are not enough.

All querysets must filter by access.

Example:

Incorrect:

```python
Task.objects.all()
```

Correct:

```python
from django.db.models import Q
from services.access_control import accessible_meetings

allowed_meetings = accessible_meetings(request.user)
Task.objects.filter(
    Q(meeting__in=allowed_meetings)
    |
    Q(assigned_to=request.user)
)
```

---

Create helper:

```
services/access_control.py
```

Example:

```python
def accessible_meetings(user):

    if user.is_admin:
        return Meeting.objects.all()

    return Meeting.objects.filter(
        Q(owner=user)
        |
        Q(participants=user)
    )
```

---

# 7. Permission Middleware

Create middleware for global security checks.

Location:

```
backend/config/middleware.py
```

Responsibilities:

* Verify authenticated sessions
* Attach permission context
* Log unauthorized attempts
* Prevent suspicious access patterns

Example:

Unauthorized attempt:

```
User 25 requested Meeting 100

Access denied
Reason:
Not a participant
```

---

# 8. API Security Rules

Every endpoint must follow:

```
Request
 ↓
Authentication Check
 ↓
Permission Check
 ↓
Business Logic
 ↓
Database Operation
```

Never:

```
Request
 ↓
Database Query
 ↓
Permission Check
```

---

# 9. Frontend Route Protection

Location:

```
frontend/middleware.ts
```

Protect:

```
/dashboard

/meetings

/tasks

/search
```

Rules:

Unauthenticated:

```
Redirect → /login
```

Authenticated:

```
Allow access
```

---

# 10. UI Permission Handling

Frontend should hide unavailable actions.

Examples:

Member viewing another user's task:

Hide:

```
Edit Assignment
Delete Task
```

Show:

```
View Details
Update Status
```

---

# 11. Audit Logging

Security-sensitive actions should be recorded.

Create:

```
AuditLog
```

Model:

Fields:

```
user

action

resource_type

resource_id

timestamp

ip_address
```

Examples:

```
John edited task assignment

Admin accessed private meeting

Sarah attempted unauthorized access
```

---

# 12. Failed Access Handling

Unauthorized requests return:

HTTP:

```
403 Forbidden
```

Response:

```json
{
 "error":
 "You do not have permission to access this resource"
}
```

Do not expose:

* existence of private resources
* internal permission rules
* database identifiers

---

# Dependencies

## Backend Packages

No major new packages required.

Required existing packages:

```
djangorestframework

djangorestframework-simplejwt
```

---

Optional:

## django-rules

Purpose:

Complex permission policies.

Install:

```bash
pip install django-rules
```

Use only if permission logic becomes too complex.

---

## django-filter

Required for secure filtered querysets.

Install:

```bash
pip install django-filter
```

---

# Frontend Packages

No new packages required.

Uses existing:

```
Next.js 15

React

Middleware API

JWT authentication
```

---

# Verification Checklist

## Authentication

* [ ] Unauthenticated users cannot access protected pages
* [ ] JWT validation works correctly
* [ ] Expired tokens are rejected
* [ ] Refresh tokens work correctly

---

## Role Enforcement

* [ ] Admin can access all resources
* [ ] Members cannot access admin features
* [ ] Role checks happen on backend
* [ ] Frontend cannot bypass permissions

---

## Meeting Security

* [ ] Owners can edit meetings
* [ ] Participants can view meetings
* [ ] Non-participants receive 403
* [ ] Meeting transcripts follow meeting permissions

---

## Task Security

* [ ] Users only see permitted tasks
* [ ] Assigned users can update status
* [ ] Members cannot reassign tasks
* [ ] Admins can override restrictions

---

## API Security

* [ ] Every protected endpoint has permissions
* [ ] Querysets filter unauthorized objects
* [ ] No direct `.objects.all()` leaks data
* [ ] Unauthorized requests return correct status codes

---

## Audit System

* [ ] Sensitive actions are logged
* [ ] Failed access attempts are recorded
* [ ] Logs contain user and resource information

---

## Final Success Criteria

Unit 14 is complete when:

1. Every EchoTask resource has enforced permissions.
2. Members can only access meetings they own or participate in.
3. Tasks respect assignment ownership rules.
4. Admin users retain complete control.
5. Security decisions are enforced entirely by Django backend.
6. Unauthorized users cannot discover or manipulate protected data.
