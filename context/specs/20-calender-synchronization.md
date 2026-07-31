# Unit 20 — Google Calendar Synchronization

Read `context/AGENTS.md` before starting

## Unit Overview

### Unit Name

Google Calendar Synchronization

---

## Goal

Implement calendar synchronization between Google Calendar and EchoTask.

Connected users should be able to synchronize upcoming Google Calendar events and store meeting metadata inside EchoTask.

---

# Dependencies

Requires:

Unit 19 — Google OAuth Integration Foundation

The Google account connection must already exist.

---

# System Boundary

This unit owns:

- Calendar API integration
- Calendar synchronization
- External event storage
- Celery synchronization jobs
- Calendar sync UI

This unit does NOT own:

- Google Meet importing
- Recording downloads
- AI processing

---

# User Flow


User

↓

Settings

↓

Sync Calendar

↓

Celery Task

↓

Google Calendar API

↓

Events Stored

↓

Upcoming Meetings Displayed


---

# Backend Implementation

Create:


services/

google/

calendar.py

---

# ExternalMeeting Model

Create:


ExternalMeeting

id

user

provider

external_id

title

description

start_time

end_time

created_at

updated_at


Provider:


GOOGLE


---

# Google Calendar Service

Responsibilities:

- Authenticate user
- Refresh tokens
- Fetch events
- Normalize calendar data


Example:

Google Event:


Title:
Team Meeting

Start:
10:00

End:
11:00


Stored:


ExternalMeeting

title:
Team Meeting


---

# Celery Integration

Create task:


sync_google_calendar(user_id)


Flow:


Celery Worker

↓

Google Calendar API

↓

Fetch Events

↓

Save External Meetings


Do not block API requests.

---

# API Endpoints

## Trigger Sync


POST

/api/v1/integrations/google/calendar/sync/


Response:

```json
{
"status":"sync_started"
}
List Calendar Events
GET

/api/v1/integrations/google/calendar/events/
Frontend

Create:

CalendarSyncButton.tsx

ExternalMeetingCard.tsx

Settings:

Google Calendar

Connected

Last synced:
5 minutes ago

[Sync Now]

Dashboard:

Add:

Upcoming Meetings

Meeting Name

Time

Source:
Google Calendar
Error Handling

Handle:

Expired tokens
Calendar permission denied
API failure
Sync failure
Testing

Backend:

Calendar fetching
Event creation
Celery execution

Frontend:

Sync button
Loading state
Error state
Documentation Updates

Update:

architecture.md

processing-pipeline.md

api-specification.md
Completion Criteria

✓ Calendar events sync

✓ External meetings stored

✓ Celery handles sync

✓ Dashboard displays events

✓ Documentation updated