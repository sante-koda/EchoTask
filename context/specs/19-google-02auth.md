
# Unit 19 — Google OAuth Integration Foundation

Read `context/AGENTS.md` before starting

## Unit Overview

### Unit Name

Google OAuth Integration Foundation

---

## Goal

Implement the foundational Google account connection system for EchoTask.

This unit allows users to securely connect their Google account through OAuth 2.0 and stores the authenticated connection for future Google Calendar and Google Meet functionality.

This unit does NOT synchronize calendars or import meetings.

---

# System Boundary

This unit owns:

- Google OAuth flow
- Google Cloud configuration
- OAuth token storage
- Integration database models
- Connection status APIs
- Connect/disconnect functionality
- Integration settings UI

This unit does NOT own:

- Calendar synchronization
- Google Meet importing
- Recording retrieval
- AI processing changes

---

# Existing Architecture

Backend:

- Django
- Django REST Framework
- PostgreSQL
- Celery
- Redis

Frontend:

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui

Design:

Follow DESIGN-mintlify.md.

---

# User Flow


User

↓

Settings

↓

Integrations

↓

Connect Google

↓

Google OAuth

↓

Permission Approval

↓

Tokens Stored

↓

Google Connected


---

# Google Cloud Setup

Create Google Cloud project.

Enable:

- Google Calendar API
- Google Meet API
- Google Drive API

Create OAuth Client:

Type:


Web Application


Environment variables:


GOOGLE_CLIENT_ID=

GOOGLE_CLIENT_SECRET=

GOOGLE_REDIRECT_URI=


Never hardcode credentials.

---

# Backend Implementation

Create:


apps/

integrations/

models.py

serializers.py

views.py

urls.py

services/

    google/

        oauth.py
        token.py

---

# Database

Create:

## ConnectedAccount Model

Fields:


id

user

provider

access_token

refresh_token

expires_at

status

created_at

updated_at


Provider:


GOOGLE


---

# Security Requirements

Implement:

- Token protection
- User ownership validation
- OAuth state validation
- No token exposure through APIs

Never return:

- access_token
- refresh_token

to frontend.

---

# API Endpoints

## Start OAuth


GET

/api/v1/integrations/google/connect/


Responsibilities:

- Generate OAuth URL
- Redirect user to Google

---

## OAuth Callback


GET

/api/v1/integrations/google/callback/


Responsibilities:

- Receive authorization code
- Exchange code for tokens
- Store ConnectedAccount
- Redirect user

---

## List Integrations


GET

/api/v1/integrations/


Response:

```json
[
 {
  "provider":"google",
  "connected":true
 }
]
Disconnect Google
POST

/api/v1/integrations/google/disconnect/

Responsibilities:

Remove credentials
Disable connection
Frontend Implementation

Create:

components/

integrations/

GoogleIntegrationCard.tsx

IntegrationStatus.tsx

Settings:

Settings

    Integrations

        Google

        Connect

States:

Disconnected:

Google Account

Connect Google

[Connect]

Connected:

Google Account

Connected ✓

[Disconnect]
Testing

Backend:

OAuth callback
Token storage
Permission checks
Disconnect flow

Frontend:

Connect button
Connected state
Disconnect action
Documentation Updates

Update:

architecture.md

security.md

database-design.md

api-specification.md
Completion Criteria

✓ Google OAuth works

✓ Account connection stored

✓ User can disconnect

✓ Tokens secured

✓ UI complete

✓ Documentation updated