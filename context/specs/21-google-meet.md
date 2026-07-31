# Unit 21 — Google Meet Meeting Import

Read `context/AGENTS.md` before starting
## Unit Overview

### Unit Name

Google Meet Meeting Import

---

## Goal

Allow EchoTask users to import Google Meet meetings into the EchoTask meeting system.

This creates the bridge between Google meetings and the existing EchoTask workflow.

---

# Dependencies

Requires:

Unit 19 — Google OAuth Integration Foundation

Unit 20 — Google Calendar Synchronization

---

# System Boundary

This unit owns:

- Detecting Google Meet meetings
- Importing external meetings
- Linking Google meetings to EchoTask meetings
- Import UI

This unit does NOT own:

- Recording retrieval
- Live transcription
- Meeting bot functionality

---

# User Flow


Google Calendar Meeting

↓

Detected Google Meet Link

↓

User Selects Meeting

↓

Import

↓

EchoTask Meeting Created


---

# Backend Implementation

Extend:


ExternalMeeting


Add:


meeting_url

platform

import_status


---

# Detect Google Meet Meetings

Identify:


meet.google.com/*


Example:


https://meet.google.com/abc-defg


Store:


platform:
GOOGLE_MEET


---

# Meeting Import Service

Create:


services/

google/

meet.py

Responsibilities:

- Validate external meeting
- Create EchoTask Meeting
- Link source metadata

---

# Import Workflow


ExternalMeeting

↓

Validation

↓

Create Meeting

↓

Link External Source

↓

Available in EchoTask


---

# API Endpoints

## List Importable Meetings


GET

/api/v1/integrations/google/meetings/


---

## Import Meeting


POST

/api/v1/integrations/google/meetings/{id}/import/


---

Response:

```json
{
"status":"imported",
"meeting_id":"123"
}
Frontend

Create:

GoogleMeetMeetingCard.tsx

ImportMeetingButton.tsx

UI:

Google Meet Meetings

--------------------

Project Review

Today 10:00

meet.google.com

[Import]

After import:

Imported ✓

Open Meeting
Integration With Existing Pipeline

After import:

Google Meet Meeting

↓

EchoTask Meeting

↓

Existing Processing Pipeline

Do not modify:

Whisper
Gemini
Tasks
Notifications
Testing

Backend:

Meet detection
Import workflow
Ownership checks

Frontend:

Import button
Success state
Failure state
Documentation Updates

Update:

architecture.md

database-design.md

api-specification.md

integration-architecture.md
Completion Criteria

✓ Google Meet links detected

✓ Users can import meetings

✓ Imported meetings appear in EchoTask

✓ Existing pipeline unaffected

✓ Documentation updated