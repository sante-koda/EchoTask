# Architecture — EchoTask

## 1. System Overview

EchoTask is a meeting-centric AI system that records meeting audio, transcribes it using speech-to-text, and processes it through AI models to generate structured outputs such as tasks, decisions, risks, and follow-ups. The system is built using a Django backend, Next.js 15 frontend, asynchronous background workers, and deployed on university-managed servers.

The architecture is designed around a strict pipeline:

```

Audio → Transcription → Transcript Storage → Transcript Timeline Viewer → AI Understanding → Structured Data → Execution

```

---

## 2. Technology Stack

| Layer                | Technology                     | Role |
|---------------------|--------------------------------|------|
| Frontend            | Next.js 15 (React)            | User interface (meetings, tasks, dashboards) |
| Backend API         | Django + Django REST Framework | Core business logic and API layer |
| AI Processing       | Google Gemini API             | Meeting intelligence extraction |
| Speech-to-Text      | AssemblyAI (via API) + Whisper (local fallback) | Audio transcription |
| Background Jobs     | Celery                        | Async processing pipeline |
| Message Broker      | Redis                         | Queue + caching layer |
| Database            | PostgreSQL                   | Structured data storage |
| Cache               | Redis                         | Sessions, job state, temporary data |
| File Storage        | University server filesystem  | Stores audio and exports |
| Auth                | Django Authentication + JWT   | Secure access control |
| Deployment          | University Linux servers + Nginx + Gunicorn | Production hosting |

---

## 3. System Boundaries (Codebase Ownership)

```

/frontend (Next.js 15)
→ UI only (no business logic)

/backend (Django)
→ Core API, authentication, business logic

/apps
→ Django modular apps:
- users
- meetings
- tasks
- insights
- notifications
- settings
- integrations (Google OAuth, token storage)

/services
→ External integrations (Gemini, Whisper, processing logic)

/workers
→ Celery tasks (async AI + transcription jobs)

/utils
→ Shared helpers (validation, parsing, formatting)

/config
→ Django settings and environment configuration

```id="boundaries-echo"

### Boundary Rules

- Frontend must only communicate via REST APIs
- Backend owns all business logic
- Workers cannot bypass Django ORM rules
- AI services are accessed only through service layer
- File storage access must be handled by backend services only

### Frontend Responsibilities

Frontend responsibilities include:
- transcript rendering
- timestamp navigation
- audio synchronization
- transcript search
- playback interaction

---

## 4. Storage Model

### 4.1 Database (PostgreSQL)

Stores:
- Users and authentication data
- Meetings metadata
- Transcript segments (timestamped text) — primary frontend interaction unit
- AI-generated insights:
  - tasks
  - decisions
  - risks
  - questions
- Task assignments and statuses
- Notifications
- Audit logs
- User preferences (appearance, notifications, meeting, AI)
- Connected OAuth accounts (Google tokens — access/refresh tokens NEVER exposed via API)
- External meetings (synced from Google Calendar)

Transcript segments are the primary unit of transcript interaction:

```
Transcript
↓
TranscriptSegment
↓
Timeline UI
↓
Audio Synchronization
```

---

### 4.2 File Storage (University Server Filesystem)

Stores:
- Raw meeting audio recordings
- Uploaded video files (if any)
- Temporary processing files
- Raw transcription JSON output (preserved for debugging, model comparison, audit)
- Exported summaries (PDF / Markdown)

> Database stores: transcript metadata, transcript segments, transcription statistics
> Filesystem stores: original audio, raw transcription JSON

> Note: Only stored file paths are tracked in the database; file content lives on the filesystem.

---

### 4.3 Cache (Redis)

Stores:
- Celery job states
- Temporary transcription outputs
- AI processing intermediate results
- Session data
- Rate limiting counters
- OAuth state values (per-request CSRF protection for OAuth flow)

---

## 5. Authentication & Access Model

### 5.1 Authentication

- Django authentication system
- JWT-based session management
- Short-lived access tokens (15–60 minutes)
- Secure refresh tokens (HTTP-only cookies)
- Passwords hashed using Django’s built-in hashing system

---

### 5.2 Authorization Model

Roles:
- **Admin** → full system access
- **Member** → access to own meetings and assigned tasks

---

### 5.3 Ownership Rules

- Each meeting has a single creator (owner)
- Only invited participants can access a meeting
- Tasks belong to:
  - a meeting
  - optionally an assigned user
- Only assigned users can update task status
- Admins can override all permissions

---

## 6. AI & Background Processing Model

EchoTask uses a Celery-driven asynchronous pipeline.

### 6.1 Processing Flow

```

Meeting Audio Upload
↓
Filesystem Storage
↓
Celery Queue
↓
Audio Chunking (if needed)
↓
TranscriptionManager
│
├── AssemblyAI Provider (Primary)
│   ↓ (on failure)
└── Whisper Provider (Fallback)
    ↓
Transcript Merge (if chunked)
↓
TranscriptSegment Storage
↓
AI_PENDING
↓
Gemini AI Analysis
↓
Extraction:

* Tasks
* Decisions
* Risks
* Questions
  ↓
  Validation Layer (Backend)
  ↓
  PostgreSQL Storage
  ↓
  Notification System

```id="ai-flow-final"

---

### 6.2 Worker Responsibilities

- Audio preprocessing (normalization, format conversion, chunking)
- Audio transcription (AssemblyAI API with local Whisper fallback)
- Transcript generation and merge (if chunked)
- TranscriptSegment creation
- Transcription retry handling
- AI inference (Gemini)
- Task extraction and structuring
- Data validation before persistence
- Notification dispatch
- Retry and failure handling

---

### 6.3 AI Constraints

- All AI outputs must be structured JSON
- Every task must include:
  - title
  - transcript reference
  - optional owner
  - optional deadline
- No AI output is stored without validation
- Invalid or incomplete outputs are rejected

---

## 7. System Invariants (Critical Rules)

These rules are non-negotiable:

1. Every task must originate from a meeting
   - No standalone task creation is allowed

2. Every task must reference a transcript segment
   - Full traceability is required

3. Raw audio is never stored in the database
   - Only file paths are stored

4. AI outputs must pass validation before persistence
   - No direct AI → database writes

5. Business logic must live in Django apps
   - Views must remain thin and API-focused

6. Meetings become immutable after finalization
   - Updates create new versions, not overwrites

7. Workers must respect Django ORM constraints
   - No bypassing model validation

---

## 8. Deployment Architecture

EchoTask is deployed on university-managed Linux servers:

### Components:
- Nginx → reverse proxy
- Gunicorn → Django application server
- PostgreSQL → database server
- Redis → cache + queue broker
- Celery workers → background processing

### Deployment Characteristics:
- No Docker usage
- Manual server configuration
- Environment variables managed on server
- Static files served via Nginx
- Logs stored on server filesystem

---

## 9. Architectural Summary

EchoTask follows a strict event-driven architecture:

```

Next.js 14 Frontend
↓
Django REST API
↓
Core Apps (Meetings, Tasks, Users)
↓
Celery Workers
↓
AssemblyAI + Gemini AI Services
↓
PostgreSQL + File Storage

```

The system is optimized for:
- traceable AI-generated outputs
- asynchronous processing
- strong data integrity
- minimal manual intervention
- university-server deployment constraints
```

---


