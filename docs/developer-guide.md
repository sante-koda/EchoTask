# EchoTask — Developer Guide

This document is written for a developer inheriting the EchoTask codebase. It explains how the system actually works, based on a complete read-only analysis of the repository.

---

## Table of Contents

1. [What EchoTask Is](#1-what-echotask-is)
2. [How the Architecture Works](#2-how-the-architecture-works)
3. [Repository Structure](#3-repository-structure)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Backend Architecture](#5-backend-architecture)
6. [Database Architecture](#6-database-architecture)
7. [API Architecture](#7-api-architecture)
8. [Authentication](#8-authentication)
9. [Permissions](#9-permissions)
10. [Audio Processing](#10-audio-processing)
11. [Transcription](#11-transcription)
12. [AI Insights](#12-ai-insights)
13. [Celery & Redis](#13-celery--redis)
14. [Search](#14-search)
15. [Notifications](#15-notifications)
16. [Configuration](#16-configuration)
17. [Testing](#17-testing)
18. [Security](#18-security)
19. [Common Modifications](#19-common-modifications)
20. [Troubleshooting](#20-troubleshooting)
21. [High-Risk Areas](#21-high-risk-areas)
22. [Technical Debt](#22-technical-debt)
23. [Documentation vs Code Inconsistencies](#23-documentation-vs-code-inconsistencies)
24. [Complete System Map](#24-complete-system-map)

---

## 1. What EchoTask Is

EchoTask is a meeting-centric AI system. It records meeting audio, transcribes it using speech-to-text, and processes the transcript through AI models to generate structured outputs: tasks, decisions, risks, questions, follow-ups, and summaries.

The core value proposition: convert unstructured spoken conversation into actionable, machine-readable workflow data — so teams move directly from discussion to execution without manual note-taking.

### Key Concepts

- **Meeting** — A recorded session (instant, scheduled, or imported). The primary source of truth for all downstream data.
- **Transcript** — The full text output of a meeting's audio, segmented by timestamp and speaker.
- **TranscriptSegment** — A single timestamped chunk of text. The primary unit for UI navigation, audio synchronization, and AI traceability.
- **MeetingInsight** — AI-generated structured understanding of a meeting (summary, decisions, risks, questions, follow-ups).
- **ExtractedTask** — An AI-drafted actionable item, pending user approval before becoming a confirmed Task.
- **Task** — A confirmed actionable item linked to a meeting and transcript segment. The execution unit of the system.
- **ProcessingStatus** — The 13-state pipeline: none → uploaded → queued → transcribing → transcription_submitted → transcription_processing → transcribed → ai_pending → analyzing → validating → insights_ready → completed → failed.

---

## 2. How the Architecture Works

The intended architecture is:

```
Next.js 15 Frontend
        ↓ REST API
Django REST Framework Backend
        ↓
Core Django Apps (meetings, tasks, insights, users, notifications, search, settings, integrations)
        ↓
Celery Workers (Redis as broker)
        ↓
┌───────────────────┬────────────────────┐
│ Transcription     │ AI Insights        │
│ (AssemblyAI →     │ (Groq → Gemini →   │
│  Whisper fallback)│  Ollama fallback)  │
└───────────────────┴────────────────────┘
        ↓
PostgreSQL + Filesystem (audio storage)
```

### What the Code Actually Implements

**DOCUMENTATION SAYS:** Next.js 14 frontend
**CODE ACTUALLY DOES:** Next.js 15.5 with React 19
**IMPACT:** Code uses App Router conventions correctly; documentation references are outdated.

**DOCUMENTATION SAYS:** Single transcription provider
**CODE ACTUALLY DOES:** TranscriptionManager orchestrates AssemblyAI (primary) with automatic fallback to local Whisper
**IMPACT:** More resilient than documented; the fallback logic is fully implemented.

**DOCUMENTATION SAYS:** Single AI provider (Gemini)
**CODE ACTUALLY DOES:** InsightManager tries Groq (primary) → Gemini (secondary) → Ollama (local fallback)
**IMPACT:** Three-tier failover is implemented and working.

**DOCUMENTATION SAYS:** Filesystem-based audio storage
**CODE ACTUALLY DOES:** Audio stored at `media/meetings/{meeting_id}/{uuid}.{ext}`, only file paths in database
**IMPACT:** Matches documentation.

---

## 3. Repository Structure

EchoTask is a monorepo managed by npm workspaces + Turborepo.

```
EchoTask/
├── apps/
│   ├── frontend/          # Next.js 15 frontend (React 19, Tailwind, Zustand)
│   └── backend/           # Django 5.2 + DRF backend
├── shared/                # Empty — intended for shared types/contracts
├── infra/                 # Deployment configs (Nginx, systemd, deploy script)
├── context/               # Project documentation, specs, architecture docs
├── docs/adr/              # Architecture Decision Records
├── package.json           # Root monorepo config
├── turbo.json             # Turborepo task runner config
├── CONTEXT.md             # Domain language glossary
├── .env.example           # Environment variable template
└── .gitignore
```

### Why It Exists This Way

The monorepo structure allows the frontend and backend to share a repository while being independently deployable. Turborepo runs build/lint/test across both apps in parallel. The `shared/` directory was intended for shared TypeScript/Python types but is currently empty.

---

## 4. Frontend Architecture

**Technology:** Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Zustand 5, TanStack Query 5, Axios, Radix UI, Framer Motion, Zod 4, React Hook Form 7

### 4.1 Application Entry

```
app/layout.tsx           → Root layout: ThemeProvider + Providers
├── app/providers.tsx    → QueryClientProvider + Toaster (sonner)
├── app/page.tsx         → Landing/marketing page (public)
├── app/login/page.tsx   → Login form (public)
├── app/register/page.tsx→ Registration form (public)
└── app/app/             → Authenticated app shell
    ├── layout.tsx       → Sidebar + TopNav + MobileNav, auth guard
    ├── loading.tsx      → Global loading state
    ├── error.tsx        → Global error boundary
    └── [routes]         → Dashboard, meetings, tasks, insights, etc.
```

### 4.2 Authentication Flow (Frontend)

The auth system uses Zustand for state and Axios interceptors for token management:

1. **Login**: `useAuthStore.login()` → POST `/api/auth/login/` → receives `{user, access}` → stores access token in memory (not localStorage) → sets `auth_valid` cookie for middleware
2. **Token storage**: Access token lives in a module-level variable in `lib/token.ts`. Deliberately NOT in localStorage (prevents XSS exposure).
3. **Request interceptor**: `lib/api.ts` attaches `Authorization: Bearer <token>` to every request
4. **Response interceptor**: On 401, attempts refresh via `POST /api/auth/refresh/`. Uses shared `refreshPromise` to prevent race conditions. On failure, clears auth and redirects to `/login`.
5. **Middleware**: `middleware.ts` checks for `refresh_token` or `auth_valid` cookie on `/app/*` routes. Server-side check.
6. **App layout**: `app/app/layout.tsx` checks `useAuthStore.isAuthenticated` client-side. Redirects to `/login` if not authenticated.

### 4.3 Routes

| Route | Purpose | Main Component | API Calls | Auth Required |
|-------|---------|---------------|-----------|---------------|
| `/` | Marketing landing page | `app/page.tsx` (10 section components) | None | No |
| `/login` | User login | `app/login/page.tsx` | POST `/api/auth/login/` | No |
| `/register` | User registration | `app/register/page.tsx` | POST `/api/auth/register/` | No |
| `/app/dashboard` | Main dashboard | `app/app/dashboard/page.tsx` | GET `/api/meetings/`, GET `/api/tasks/` | Yes |
| `/app/meetings` | Meeting list | `app/app/meetings/page.tsx` | GET `/api/meetings/`, POST `/api/meetings/` | Yes |
| `/app/meetings/[id]` | Meeting detail | `app/app/meetings/[id]/page.tsx` | GET `/api/meetings/{id}/`, POST upload, GET transcript, GET insights | Yes |
| `/app/tasks` | Task list | `app/app/tasks/page.tsx` | GET `/api/tasks/` | Yes |
| `/app/tasks/[id]` | Task detail | `app/app/tasks/[id]/page.tsx` | GET task, history, source, users | Yes |
| `/app/insights` | AI insights overview | `app/app/insights/page.tsx` | GET meetings with insights, GET insights per meeting | Yes |
| `/app/search` | Global search | `app/app/search/page.tsx` | GET `/api/search/` | Yes |
| `/app/notifications` | Notifications | `app/app/notifications/page.tsx` | GET `/api/notifications/` | Yes |
| `/app/settings` | Settings hub | `app/app/settings/page.tsx` | GET/PATCH `/api/v1/settings/` | Yes |
| `/app/settings/notifications` | Notification prefs | `settings/notifications/page.tsx` | GET/PATCH `/api/v1/settings/notifications/` | Yes |
| `/app/settings/meetings` | Meeting prefs | `settings/meetings/page.tsx` | GET/PATCH `/api/v1/settings/meetings/` | Yes |
| `/app/settings/meetings/ai` | AI prefs | `settings/meetings/ai/page.tsx` | GET/PATCH `/api/v1/settings/ai/` | Yes |
| `/app/settings/integrations` | Google integration | `settings/integrations/page.tsx` | GET integrations, calendar events, meetings | Yes |
| `/app/settings/security` | Security (placeholder) | `settings/security/page.tsx` | None (UI only) | Yes |
| `/app/settings/data` | Data & privacy (placeholder) | `settings/data/page.tsx` | None (UI only) | Yes |

### 4.4 Data Flow Pattern

```
User action → Component → React Query hook / Service function → Axios request → Django API
    ↓
HTTP response → React Query cache update → Component re-render
```

**State management:**
- **Server state**: TanStack Query handles all data fetching, caching, refetching, optimistic updates
- **Client state**: Zustand handles only auth state (user, token, isAuthenticated)
- **Form state**: React Hook Form + Zod validation
- **UI state**: Local `useState` in components

### 4.5 Key Component Groups

**Layout** (`components/layout/`):
- `Sidebar` — Fixed 72px left sidebar (desktop). Theme toggle, nav links, logout.
- `TopNav` — Top bar with logo, nav tabs, search, notifications, user chip.
- `MobileNav` — Bottom tab bar (mobile).
- `PageTransition` — Framer Motion fade-in wrapper.

**Meetings** (`components/meetings/`):
- `AudioUploadCard` — Full upload lifecycle with XHR progress tracking.
- `UploadDropzone` — React Dropzone wrapper (mp3, wav, m4a, mp4, webm; 250MB max).
- `ProcessingStatusBadge` — Colored badge for each of 13 processing states.
- `ProcessingTimeline` — Vertical pipeline visualization (9 stages).

**Meeting AI** (`components/meetings/ai/`):
- `IntelligencePanel` — Slide-out right panel (420px) showing AI intelligence. Composes SummaryCard + TasksList + DecisionList + RiskList + QuestionList + FollowUpList.
- `TasksList` — Full-featured: approve/reject, inline edit, email assignment with preview.
- `InsightItem` — Universal building block for decisions, risks, questions, follow-ups.

**Transcript** (`components/transcript/`):
- `TranscriptViewer` — Manages audio playback state, search, active segment tracking. Coordinates AudioPlayer + TranscriptTimeline + TranscriptStatistics.
- `AudioPlayer` — Lazy-loads React Player. Hidden player + visible PlaybackControls.
- `TranscriptTimeline` — Renders segment list with active highlighting and auto-scroll.

**Tasks** (`components/tasks/`):
- `TaskDashboard` — Fetches tasks, manages filters, optimistic status mutations.
- `TaskCard` — Expandable card with status badge, deadline, confidence.

**Feedback** (`components/feedback/`):
- `ErrorMessage`, `EmptyState`, `LoadingState`, `ConfirmDialog`, `Toast` (sonner)

---

## 5. Backend Architecture

**Technology:** Django 5.2, Django REST Framework, Celery, Redis, PostgreSQL, AssemblyAI, Whisper, Groq, Gemini, Ollama

### 5.1 Django Apps

| App | Purpose | Key Models |
|-----|---------|------------|
| `users` | Authentication, user management | `User` (UUID PK, email-based, admin/member roles) |
| `meetings` | Core meeting + transcript domain | `Meeting`, `Transcript`, `TranscriptSegment` |
| `tasks` | Confirmed actionable items | `Task`, `TaskActivity` |
| `insights` | AI-generated meeting intelligence | `MeetingInsight`, `ExtractedTask`, `Decision`, `Risk`, `Question`, `FollowUp`, `AIInsight` |
| `notifications` | In-app + email notifications | `Notification`, `NotificationDelivery` |
| `integrations` | Google OAuth, Calendar, Meet | `ConnectedAccount`, `ExternalMeeting` |
| `search` | Cross-entity search | (no models — uses other apps' models) |
| `settings` | User preferences | `UserPreference`, `NotificationPreference`, `MeetingPreference`, `AIPreference` |
| `core` | Shared infrastructure | `AuditLog`, permission classes |

### 5.2 Service Layers

**AI Pipeline** (`services/ai/`):
- `InsightManager` — Orchestrates Groq → Gemini → Ollama failover. Handles chunking for large transcripts (80K char threshold). Deduplicates by transcript_segment_id.
- `PromptEngine` — Builds analysis prompts from meeting context + transcript segments.
- `json_parser` — Strips code fences, repairs malformed JSON.
- `insight_validator` — Pydantic schema validation + business validation (confidence bounds).

**Transcription Pipeline** (`services/transcription/`):
- `TranscriptionManager` — Tries AssemblyAI first, falls back to local Whisper.
- `AssemblyAIProvider` — Async submit → poll → fetch pattern. Speaker diarization enabled.
- `WhisperProvider` — Local `faster-whisper` model. VAD filter. No speaker labels.
- `chunker` — FFmpeg-based audio chunking for large files. Configurable duration.
- `merge` — Re-indexes segments with time offsets after chunked transcription.

**Access Control** (`services/access_control.py`):
- `accessible_meetings(user)` — Returns meetings where user is staff/admin (all), created_by user, or user is participant.

### 5.3 Celery Workers

| Worker File | Tasks | Purpose |
|-------------|-------|---------|
| `workers/transcription.py` | `transcribe_meeting`, `poll_transcription`, `recover_stuck_transcriptions` | Audio → Transcript |
| `workers/tasks/ai_processing.py` | `process_ai_insights` | Transcript → AI insights |
| `workers/tasks/calendar_sync.py` | `sync_google_calendar` | Google Calendar sync |

### 5.4 How Apps Communicate

Apps communicate through:
1. **Direct imports**: `tasks/services.py` imports from `meetings/models.py` and `insights/models.py`
2. **Services layer**: Cross-cutting logic lives in `services/` (access_control, ai, transcription, email)
3. **Celery tasks**: Async communication between apps (e.g., transcription worker triggers AI processing)
4. **Django signals**: `notifications/signals.py` listens to Task and Meeting pre_save/post_save

---

## 6. Database Architecture

### 6.1 Core Models

| Model | Purpose | Key Fields | Relationships |
|-------|---------|------------|---------------|
| `User` | Application user | id (UUID), email, first_name, last_name, role, is_active | Owns Meetings, has Preferences |
| `Meeting` | Meeting session | id (UUID), title, status (6 states), processing_status (13 states), storage_path, mime_type, file_size, duration_seconds | FK→User (created_by), M2M→User (participants) |
| `Transcript` | Transcription run | id (UUID), status, language, whisper_model, duration_seconds, raw_whisper_output_path | FK→Meeting |
| `TranscriptSegment` | Timestamped text | id (UUID), segment_index, start_time, end_time, text, speaker_label, confidence | FK→Transcript |
| `Task` | Confirmed task | id (UUID), title, status (TODO/IN_PROGRESS/DONE/BLOCKED), deadline, confidence_score | FK→Meeting, FK→TranscriptSegment, FK→User (assigned_user) |
| `TaskActivity` | Task audit trail | id, action, old_value, new_value | FK→Task, FK→User (performed_by) |
| `MeetingInsight` | AI insight container | id (UUID), summary, processing_status, model_used, error_message | FK→Meeting |
| `ExtractedTask` | AI-drafted task | id (UUID), title, owner, deadline, confidence, status (draft/approved/rejected), assignee_email | FK→Meeting, FK→TranscriptSegment |
| `Decision` | AI-detected decision | id (UUID), content, confidence, status | FK→Meeting, FK→TranscriptSegment |
| `Risk` | AI-detected risk | id (UUID), description, confidence, status | FK→Meeting, FK→TranscriptSegment |
| `Question` | AI-detected question | id (UUID), content, confidence, status | FK→Meeting, FK→TranscriptSegment |
| `FollowUp` | AI-detected follow-up | id (UUID), content, confidence, status | FK→Meeting, FK→TranscriptSegment |
| `Notification` | User notification | id, notification_type, title, message, is_read | FK→User (recipient), FK→Task, FK→Meeting |
| `NotificationDelivery` | Email delivery tracking | idempotency_key (unique), status | OneToOne→Notification |
| `ConnectedAccount` | OAuth token store | id (UUID), provider, access_token, refresh_token, expires_at, status | FK→User, unique_together(user, provider) |
| `ExternalMeeting` | Synced calendar event | id (UUID), external_id, title, meeting_url, platform, import_status | FK→User, unique_together(user, provider, external_id) |
| `UserPreference` | Theme/density prefs | id (UUID), theme, language, timezone, interface_density, animation_enabled | OneToOne→User |
| `NotificationPreference` | Email notification toggles | id (UUID), email_meeting_completed, email_task_assigned, etc. | OneToOne→User |
| `MeetingPreference` | Meeting processing prefs | id (UUID), auto_process_meetings, auto_generate_summary, etc. | OneToOne→User |
| `AIPreference` | AI processing prefs | id (UUID), summary_style, processing_mode, task_confidence_threshold | OneToOne→User |
| `AuditLog` | Access audit trail | id, user, action, resource_type, resource_id, ip_address, timestamp | FK→User (nullable) |

### 6.2 Relationship Diagram

```
User
 ├── owns → Meeting (created_by)
 ├── participates in → Meeting (M2M: participants)
 ├── has → UserPreference (OneToOne)
 ├── has → NotificationPreference (OneToOne)
 ├── has → MeetingPreference (OneToOne)
 ├── has → AIPreference (OneToOne)
 ├── has → ConnectedAccount (one per provider)
 ├── receives → Notification
 └── creates → TaskActivity

Meeting
 ├── has → Transcript (one or more versions)
 ├── has → MeetingInsight
 ├── has → ExtractedTask (AI-drafted)
 ├── has → Decision, Risk, Question, FollowUp
 ├── has → Task (confirmed)
 ├── has → ExternalMeeting (if imported)
 └── has → Notification (meeting_processed)

Transcript
 └── has → TranscriptSegment (ordered by segment_index)

TranscriptSegment
 ├── referenced by → Task (transcript_segment FK)
 ├── referenced by → ExtractedTask
 ├── referenced by → Decision, Risk, Question, FollowUp
 └── referenced by → AIInsight

Task
 ├── belongs to → Meeting
 ├── references → TranscriptSegment
 ├── assigned to → User (assigned_user)
 └── has → TaskActivity (audit trail)
```

### 6.3 Status State Machines

**Meeting.Status** (6 states):
```
DRAFT → SCHEDULED → RECORDING → PROCESSING → COMPLETED → ARCHIVED
```

**Meeting.ProcessingStatus** (13 states):
```
NONE → UPLOADED → QUEUED → TRANSCRIBING → TRANSCRIPTION_SUBMITTED
  → TRANSCRIPTION_PROCESSING → TRANSCRIBED → AI_PENDING → ANALYZING
  → VALIDATING → INSIGHTS_READY → COMPLETED
                                    ↘ FAILED (from any active state)
```

Transition rules are enforced by `MeetingService.VALID_TRANSITIONS` and `MeetingService.UPLOAD_TRANSITIONS` in `apps/meetings/services.py`.

---

## 7. API Architecture

### 7.1 URL Structure

All API endpoints return the standard envelope: `{success: boolean, data: T | null, error: {code, message} | null}`.

```
/api/auth/                          → Login, Register, Refresh, Logout
/api/users/                         → User list (paginated)
/api/meetings/                      → Meeting CRUD (DRF ViewSet)
/api/meetings/{id}/upload/          → Audio file upload
/api/meetings/{id}/transcript/      → Latest transcript
/api/meetings/{id}/transcript/segments/ → Transcript segments
/api/meetings/{id}/insights/        → All AI insights for meeting
/api/meetings/{id}/ai-status/       → AI processing status
/api/meetings/{id}/tasks/           → Tasks for meeting
/api/tasks/                         → Task list (paginated)
/api/tasks/{id}/                    → Task detail
/api/tasks/{id}/status/             → Update task status
/api/tasks/{id}/assignment/         → Update task assignment
/api/tasks/{id}/history/            → Task activity log
/api/tasks/{id}/source/             → Source transcript segment
/api/notifications/                 → Notification list
/api/notifications/{id}/read/       → Mark as read
/api/notifications/read-all/        → Mark all as read
/api/search/                        → Global search
/api/v1/settings/                   → User preferences (get/update)
/api/v1/settings/notifications/     → Notification preferences
/api/v1/settings/meetings/          → Meeting preferences
/api/v1/settings/ai/                → AI preferences
/api/v1/integrations/               → Integration status
/api/v1/integrations/google/connect/    → Google OAuth URL
/api/v1/integrations/google/disconnect/ → Disconnect Google
/api/v1/integrations/google/calendar/sync/   → Trigger calendar sync
/api/v1/integrations/google/calendar/events/  → Calendar events
/api/v1/integrations/google/meetings/        → Google Meet meetings
/api/v1/integrations/google/meetings/{id}/import/ → Import meeting
/api/schema/                        → OpenAPI schema
/api/docs/                          → Swagger UI
/health                             → Health check (DB, Redis, Celery)
```

### 7.2 Key Endpoint Details

**Meeting Upload** (`POST /api/meetings/{id}/upload/`):
- Frontend: `AudioUploadCard` uses raw XHR for progress tracking
- Backend: `MeetingUploadView` → `validate_upload()` (MIME check, 250MB limit) → `store_upload()` → enqueues `process_meeting_audio.delay()`
- Returns: `{meeting_id, status: "uploaded"}`

**Meeting List** (`GET /api/meetings/`):
- Uses `accessible_meetings()` queryset filter
- DRF `PageNumberPagination` (20 per page)
- Supports search, filter by status/processing_status, ordering

**Task Status Update** (`PATCH /api/tasks/{id}/status/`):
- Permission: `CanUpdateTaskStatus` (assigned user or admin only)
- Service: `update_task_status()` transitions status + logs `TaskActivity`
- Optimistic update on frontend via React Query

---

## 8. Authentication

### 8.1 Login Flow

```
Frontend                    Backend                     Database
────────                    ───────                     ────────
Login form submit
  → POST /api/auth/login/
                            LoginView.post()
                              → LoginSerializer validates
                              → Django authenticate()
                              → RefreshToken.for_user(user)
                              → set_cookie(refresh_token, httponly)
                              → return {user, access_token}
  ← 200 {success, data: {user, access}}
  → store access token in memory
  → set auth_valid cookie
  → redirect to /app/dashboard
```

### 8.2 Token Management

- **Access token**: Short-lived (1 hour). Stored in memory (`lib/token.ts`). Sent as `Authorization: Bearer <token>`.
- **Refresh token**: 7-day lifetime. Stored as HTTP-only cookie (`refresh_token`). Used to get new access tokens.
- **Token rotation**: Enabled. `ROTATE_REFRESH_TOKENS = True`, `BLACKLIST_AFTER_ROTATION = True`.
- **Refresh flow**: On 401, `lib/api.ts` interceptor calls `POST /api/auth/refresh/` with the cookie. On success, stores new access token. On failure, clears auth and redirects to `/login`.

### 8.3 Logout Flow

```
Frontend                    Backend
────────                    ───────
useAuthStore.logout()
  → POST /api/auth/logout/
                            LogoutView.post()
                              → Blacklists refresh token
                              → Deletes refresh_token cookie
  ← 200
  → Clear access token from memory
  → Clear auth_valid cookie
  → Redirect to /login
```

### 8.4 Registration Flow

```
Frontend                    Backend
────────                    ───────
Register form submit
  → POST /api/auth/register/
                            RegisterView.post()
                              → RegisterSerializer validates
                              → User.objects.create_user()
                              → MeetingService.add_assignee_to_meetings(user)
                              → RefreshToken.for_user(user)
                              → set_cookie(refresh_token)
  ← 201 {success, data: {user, access}}
  → Auto-login (store token, redirect to dashboard)
```

The `add_assignee_to_meetings()` call on registration automatically adds the new user as a meeting participant if they were already listed as an extracted task owner by email.

---

## 9. Permissions

### 9.1 Permission Classes

All permission classes are in `apps/core/permissions/`.

**Meeting Permissions** (`meeting_permissions.py`):
- `CanViewMeeting` — Admin/staff, meeting owner, or meeting participant
- `CanEditMeeting` — Admin/staff or meeting owner only
- `CanDeleteMeeting` — Admin/staff or meeting owner only

**Task Permissions** (`task_permissions.py`):
- `CanViewTask` — Admin, meeting owner, meeting participant, or assigned user
- `CanUpdateTaskStatus` — Assigned user or admin only
- `CanEditTaskAssignment` — Meeting creator or admin only

**Insight Permissions** (`insight_permissions.py`):
- `CanAccessInsight` — Checks meeting ownership or participation

**Notification Permissions** (`notification_permissions.py`):
- `CanAccessNotification` — Recipient only (or admin)

### 9.2 Access Control Service

`services/access_control.py` contains `accessible_meetings(user)`:
- Staff/admin users: see all meetings
- Regular users: see meetings where they are `created_by` OR `participant`
- Used by: `MeetingViewSet.get_queryset()`, `TaskListView.get()`, `SearchService`

---

## 10. Audio Processing

### 10.1 Upload Flow

```
Frontend: AudioUploadCard (XHR with progress)
  → POST /api/meetings/{id}/upload/ (multipart/form-data)
    → MeetingUploadView
      → validate_upload() [upload_service.py]
        → python-magic MIME check (audio/mpeg, audio/wav, audio/mp4, video/mp4, video/webm)
        → mutagen audio probe (validates audio streams)
        → 250MB size limit
      → store_upload() [upload_service.py]
        → Generates unique path: media/meetings/{meeting_id}/{uuid}.{ext}
        → Writes file to filesystem
        → Updates Meeting: storage_path, mime_type, file_size, duration_seconds
        → Sets upload_status=UPLOADED, processing_status=UPLOADED
      → process_meeting_audio.delay(meeting_id) [enqueues Celery task]
    ← 200 {meeting_id, status: "uploaded"}
```

### 10.2 Supported Formats

- `audio/mpeg` (MP3)
- `audio/wav` (WAV)
- `audio/mp4`, `audio/m4a` (M4A/AAC)
- `video/mp4` (MP4 with audio)
- `video/webm` (WebM)

### 10.3 File Storage

- **Location**: `MEDIA_ROOT/meetings/{meeting_id}/{uuid}.{ext}`
- **Database**: Only `storage_path`, `mime_type`, `file_size`, `duration_seconds` are stored
- **Original files**: Never modified; kept for reprocessing
- **Cleanup**: Old files are deleted when a new upload replaces an existing one

---

## 11. Transcription

### 11.1 Celery Task Chain

```
process_meeting_audio (apps/meetings/tasks.py)
  → Sets processing_status=QUEUED
  → Calls transcribe_meeting.delay()

transcribe_meeting (workers/transcription.py)
  → Sets processing_status=TRANSCRIBING
  → Calls TranscriptionManager.transcribe(audio_path)
    → Tries AssemblyAI first
    → On failure: falls back to Whisper (if ENABLE_LOCAL_TRANSCRIPTION_FALLBACK=True)
  → On success: saves transcript_id, sets TRANSCRIPTION_SUBMITTED
  → Enqueues poll_transcription

poll_transcription (workers/transcription.py)
  → Polls AssemblyAI for completion (max 60 retries × 30s)
  → On completion:
    → Gets transcript result
    → Creates Transcript record
    → Creates TranscriptSegment records (ordered by segment_index)
    → Sets processing_status=TRANSCRIBED
    → Enqueues process_ai_insights.delay()
  → On failure:
    → Falls back to Whisper if enabled
    → Sets processing_status=FAILED after all retries exhausted
```

### 11.2 TranscriptionManager

`services/transcription/manager.py` — `TranscriptionManager`:

1. **Primary**: AssemblyAI (async submit → poll → fetch)
   - Speaker diarization enabled
   - Returns speaker labels via utterances
   - Falls back to word-grouping if utterances unavailable

2. **Fallback**: Local Whisper (only if `ENABLE_LOCAL_TRANSCRIPTION_FALLBACK=True`)
   - Model: `base.en` (configurable via `WHISPER_MODEL_SIZE`)
   - CPU with int8 quantization
   - VAD filter enabled
   - No speaker labels (hardcoded "Speaker Unknown")

### 11.3 Audio Chunking

`services/transcription/chunker.py`:

- Triggered when audio duration exceeds `CHUNK_DURATION_MINUTES` (default: 5 min)
- Uses FFmpeg to split audio into chunks
- Each chunk is transcribed separately
- Chunks are merged with timestamp offsets via `services/transcription/merge.py`
- Chunking is invisible to the rest of the pipeline

### 11.4 Retry Policy

- Max retries: 3 (transcribe_meeting), 60 (poll_transcription)
- Strategy: Exponential backoff (30s → 60s → 120s)
- Stuck recovery: `recover_stuck_transcriptions` beat task runs every 10 minutes, marks meetings stuck >45min as FAILED

---

## 12. AI Insights

### 12.1 Processing Flow

```
process_ai_insights (workers/tasks/ai_processing.py)
  → Validates meeting is TRANSCRIBED or AI_PENDING
  → Creates/updates MeetingInsight record
  → Loads TranscriptSegments from database
  → Calls InsightManager.generate(transcript_text, meeting)
    → Builds prompt via PromptEngine
    → Tries providers in order: Groq → Gemini → Ollama
    → For each provider:
      → Sends prompt to API
      → Parses JSON response (json_parser)
      → Validates via Pydantic schema + business rules
    → If transcript >80K chars: splits into chunks, processes separately, merges
  → Bulk creates: ExtractedTask, Decision, Risk, Question, FollowUp
  → For each task with owner: sends assignment email
  → Sends "meeting_processed" notification
  → Updates meeting to INSIGHTS_READY
```

### 12.2 AI Providers

| Provider | Model | Role | Max Input | Timeout |
|----------|-------|------|-----------|---------|
| Groq | llama-3.3-70b-versatile | Primary | 8K chars (truncated) | 60s |
| Gemini | gemini-2.5-flash | Secondary | Full transcript | 120s |
| Ollama | phi3:mini | Fallback (local) | Full transcript | 180s |

### 12.3 Prompt Structure

`services/ai/prompts/meeting_analysis.py` — Prompt v2.2:

```
System: You are an expert meeting analyst...
Instructions: Extract the following from the transcript:
  - Summary (2-3 sentences)
  - Tasks (title, owner, deadline, confidence, source_segment_id)
  - Decisions (content, confidence, source_segment_id)
  - Risks (description, confidence, source_segment_id)
  - Questions (content, confidence, source_segment_id)
  - Follow-ups (content, confidence, source_segment_id)
Output: Strict JSON matching the provided schema
Constraints:
  - Every item must reference a transcript segment UUID
  - Confidence must be 0.0-1.0
  - No free text — structured JSON only
```

### 12.4 Validation

`services/ai/validators/insight_validator.py`:
1. Parse JSON response
2. Validate against Pydantic schema (`MeetingIntelligence`)
3. Business validation: confidence scores in 0.0-1.0, required fields present
4. Invalid/missing fields are rejected; no partial data persisted

### 12.5 Failure Handling

- Each provider failure triggers automatic failover to the next
- `RecoverableAIError` (timeout, rate limit, 5xx) → skip to next provider
- `NonRecoverableAIError` (auth, bad request) → skip to next provider
- `AllProvidersFailed` → meeting marked as FAILED
- JSON repair attempted once per response (brace extraction, trailing comma fix)

---

## 13. Celery & Redis

### 13.1 Configuration

`config/celery.py`:
- **Broker**: Redis (default: `redis://localhost:6379/0`)
- **Result backend**: Redis (default: `redis://localhost:6379/1`)
- **Task serializer**: JSON
- **Timezone**: UTC
- **Soft time limit**: 1800s (30 min)
- **Hard time limit**: 2700s (45 min)
- **ACKS_LATE**: True (tasks acknowledged after completion)
- **PREFETCH_MULTIPLIER**: 1 (one task at a time per worker)
- **MAX_TASKS_PER_CHILD**: 100 (worker restart after 100 tasks)

### 13.2 Task Dependency Chain

```
Upload Audio
  ↓
process_meeting_audio (apps/meetings/tasks.py)
  ↓
transcribe_meeting (workers/transcription.py)
  ↓
poll_transcription (workers/transcription.py)
  ↓
process_ai_insights (workers/tasks/ai_processing.py)
  ↓
send_notification (apps/notifications/tasks.py)
```

### 13.3 Periodic Tasks (Celery Beat)

| Task | Schedule | Purpose |
|------|----------|---------|
| `check_deadline_reminders` | Every hour | Find tasks due in next 24h, send reminders |
| `check_overdue_tasks` | Every hour | Find past-deadline tasks, send notifications |
| `recover_stuck_transcriptions` | Every 10 minutes | Mark meetings stuck >45min as FAILED |

### 13.4 Monitoring Task State

- **Queued**: Task is in Redis queue, not yet picked up by worker
- **Running**: Worker has started executing the task
- **Completed**: Task finished successfully, result stored in Redis
- **Failed**: Task raised an exception, retry count exhausted
- **Retrying**: Task failed but has retries remaining

You can check task state via:
- Redis CLI: `redis-cli LLEN celery` (queue length)
- Django admin: `django_celery_results` shows task history
- Celery Flower (if installed): web-based monitoring

---

## 14. Search

### 14.1 Implementation

`services/search_service.py` — `SearchService`:

**PostgreSQL mode** (production):
- Uses `SearchVector`, `SearchRank`, `TrigramSimilarity`
- Full-text search across: meeting titles, transcript segment text, task titles, insight summaries
- Results ranked by relevance score
- Access control: staff see all, others see created_by OR participant

**SQLite fallback** (development):
- Simple `__icontains` queries
- No ranking
- Graceful degradation

### 14.2 Search Flow

```
Frontend: SearchBar → GET /api/search/?q=query&type=meeting&date=today
  → SearchView._build_filters() — extracts type, date, user, status filters
  → SearchService.search(query, filters, user, page)
    → Queries meetings, transcript_segments, tasks, insights
    → Filters by access control
    → Ranks by relevance
    → Paginates (20 per page)
  ← 200 {results: [{type, id, title, ...}], total, page, total_pages}
```

### 14.3 Search Result Types

- `meeting` — Meeting title, status, date
- `transcript` — Segment text with timestamp and speaker
- `task` — Task title, status, meeting reference
- `insight_summary` — Meeting summary text
- `insight_decision` — Decision content
- `insight_risk` — Risk description
- `insight_question` — Question content

---

## 15. Notifications

### 15.1 Notification Types

1. **meeting_processed** — Sent when AI analysis completes
2. **task_assigned** — Sent when a task is assigned to a user
3. **deadline_reminder** — Sent 24h before task deadline
4. **overdue_task** — Sent when task passes deadline

### 15.2 Trigger Mechanisms

**Django signals** (`notifications/signals.py`):
- `pre_save` on Task → captures `_old_assigned_user_id`
- `pre_save` on Meeting → captures `_old_processing_status`
- `post_save` on Task → if assignment changed, fires `send_notification` Celery task

**Celery tasks** (`notifications/tasks.py`):
- `send_notification` — Creates Notification + NotificationDelivery, sends HTML email
- `check_deadline_reminders` — Beat task, finds tasks due in 24h
- `check_overdue_tasks` — Beat task, finds past-deadline tasks

### 15.3 Email Delivery

- Templates in `notifications/templates/emails/` (deadline_reminder, meeting_processed, task_assigned)
- Sent via Django `send_mail` (configured for SMTP)
- Idempotency: SHA-256 key of (type + recipient + task + meeting + timestamp) prevents duplicates
- `NotificationDelivery` tracks email_pending → delivered status

### 15.4 User Preferences

Notification delivery respects user preferences:
- `NotificationPreference.email_meeting_completed`
- `NotificationPreference.email_task_assigned`
- `NotificationPreference.email_deadline_reminder`
- `NotificationPreference.email_ai_failure`
- `NotificationPreference.email_weekly_summary`
- `NotificationPreference.in_app_updates`

---

## 16. Configuration

### 16.1 Backend Environment Variables

| Variable | Used By | Purpose | Required? |
|----------|---------|---------|-----------|
| `SECRET_KEY` | Django | JWT signing, CSRF | Yes |
| `DEBUG` | Django | Debug mode | Yes |
| `ALLOWED_HOSTS` | Django | Allowed hostnames | Yes |
| `DATABASE_URL` | Django | PostgreSQL connection | Yes |
| `REDIS_URL` | Django/Celery | Redis connection | Yes |
| `ASSEMBLYAI_API_KEY` | Transcription | AssemblyAI API access | Yes (if TRANSCRIPTION_PROVIDER=assemblyai) |
| `GROQ_API_KEY` | AI Insights | Groq API access | No (skipped if missing) |
| `GEMINI_API_KEY` | AI Insights | Gemini API access | No (skipped if missing) |
| `OLLAMA_BASE_URL` | AI Insights | Ollama server URL | No (skipped if missing) |
| `OLLAMA_MODEL` | AI Insights | Ollama model name | No |
| `GOOGLE_CLIENT_ID` | Integrations | Google OAuth | No |
| `GOOGLE_CLIENT_SECRET` | Integrations | Google OAuth | No |
| `GOOGLE_REDIRECT_URI` | Integrations | OAuth callback URL | No |
| `EMAIL_HOST` | Notifications | SMTP server | No |
| `EMAIL_PORT` | Notifications | SMTP port | No |
| `EMAIL_HOST_USER` | Notifications | SMTP username | No |
| `EMAIL_HOST_PASSWORD` | Notifications | SMTP password | No |
| `ENABLE_LOCAL_TRANSCRIPTION_FALLBACK` | Transcription | Enable Whisper fallback | No (default: False) |
| `WHISPER_MODEL_SIZE` | Transcription | Whisper model | No (default: base.en) |
| `WHISPER_DEVICE` | Transcription | Compute device | No (default: cpu) |
| `WHISPER_COMPUTE_TYPE` | Transcription | Quantization | No (default: int8) |
| `CHUNK_DURATION_MINUTES` | Transcription | Chunk size | No (default: 5) |
| `COOKIE_SECURE` | Django | Secure cookies | No (default: not DEBUG) |

### 16.2 Frontend Environment Variables

| Variable | Purpose | Required? |
|----------|---------|-----------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | Yes (default: http://localhost:8001) |

### 16.3 Configuration Flow

```
.env file (root or backend/)
  ↓
Django settings.py (environ.Env reads .env)
  ↓
Services read settings (via django.conf.settings)
  ↓
External providers (API keys, connection strings)
```

---

## 17. Testing

### 17.1 Current Test Coverage

| Area | Test Files | What's Tested |
|------|------------|---------------|
| Users | `apps/users/tests/test_auth_integration.py` | Auth integration (register, login, refresh) |
| Meetings | `apps/meetings/tests/test_e2e_flow.py` | E2E meeting flow |
| AI Services | `services/ai/tests/test_providers.py` | JSON parsing, validation, provider calls, failover |
| AI Database | `services/ai/tests/test_database.py` | Insight persistence (tasks, decisions, risks, etc.) |
| Integrations | `apps/integrations/tests/test_integration_flow.py` | Google integration flow |

### 17.2 What's NOT Tested

- Tasks app (no tests directory exists)
- Notifications app
- Search app
- Settings app
- Workers (Celery tasks)
- Frontend components (no test files)
- Permissions (no unit tests)
- Access control service

### 17.3 Running Tests

```bash
# Backend
cd apps/backend
python manage.py test

# With pytest (if configured)
pytest

# Frontend (if configured)
cd apps/frontend
npm test
```

---

## 18. Security

### 18.1 Authentication Security

- **JWT tokens**: Access tokens short-lived (1hr), refresh tokens in HTTP-only cookies
- **Token rotation**: Enabled; refresh tokens are blacklisted after rotation
- **Password hashing**: Django's built-in PBKDF2
- **CORS**: Configured for localhost only in development

### 18.2 Known Security Findings

**MEDIUM:**
- `deploy.sh` contains hardcoded PostgreSQL password (`Mzuni#2025`). Should use environment variables.
- Google OAuth button on login/register pages is non-functional (no onClick handler). Could confuse users.

**LOW:**
- `db.sqlite3`, `dev.db`, `test_e2e.sqlite3` exist on disk but are gitignored. Not committed to repo.
- `SocialProofBar` shows "10 Million+ Users" — misleading marketing copy.

### 18.3 Permission Bypass Risks

- `GoogleCallbackView` has `permission_classes = []` (no auth). This is intentional for OAuth callback but means the endpoint is publicly accessible.
- Health check endpoint is `AllowAny` — exposes system status. Consider restricting in production.

---

## 19. Common Modifications

### Change the Dashboard UI

```
File: apps/frontend/app/app/dashboard/page.tsx
Components: StatCard, Card (inline in same file)
Related: apps/frontend/services/meeting.service.ts, apps/frontend/services/task.service.ts
```

### Change Meeting Card

```
File: apps/frontend/components/meetings/ (check which component renders cards)
API: apps/frontend/services/meeting.service.ts → GET /api/meetings/
Backend: apps/backend/apps/meetings/views.py → MeetingViewSet
```

### Change Meeting Upload Behavior

```
Frontend: apps/frontend/components/meetings/AudioUploadCard.tsx (XHR upload with progress)
Backend endpoint: apps/backend/apps/meetings/upload_view.py → MeetingUploadView
Serializer: apps/backend/apps/meetings/upload_serializer.py
Service: apps/backend/apps/meetings/upload_service.py → validate_upload(), store_upload()
Celery task: apps/backend/apps/meetings/tasks.py → process_meeting_audio
Storage: MEDIA_ROOT/meetings/{meeting_id}/{uuid}.{ext}
```

### Change Transcription Provider

```
Service: apps/backend/services/transcription/manager.py → TranscriptionManager
Configuration: apps/backend/config/settings.py → TRANSCRIPTION_PROVIDER, ASSEMBLYAI_API_KEY
Worker: apps/backend/workers/transcription.py → transcribe_meeting, poll_transcription
Fallback: apps/backend/services/transcription/whisper_provider.py
Tests: apps/backend/services/ai/tests/ (none for transcription currently)
```

### Change AI Provider

```
Service: apps/backend/services/ai/manager.py → InsightManager
Provider: apps/backend/services/ai/providers/groq_provider.py (or gemini/ollama)
Configuration: apps/backend/config/settings.py → GROQ_API_KEY, GEMINI_API_KEY, OLLAMA_BASE_URL
Prompt: apps/backend/services/ai/prompts/meeting_analysis.py
Schema: apps/backend/services/ai/schemas.py
Validation: apps/backend/services/ai/validators/insight_validator.py
Tests: apps/backend/services/ai/tests/test_providers.py
```

### Add a New Meeting Field

Every place that must change:
```
1. Model: apps/backend/apps/meetings/models.py → Meeting class
2. Migration: python manage.py makemigrations meetings
3. Serializer: apps/backend/apps/meetings/serializers.py → MeetingSerializer
4. API: (automatic via ViewSet)
5. Frontend type: apps/frontend/types/meeting.ts → Meeting interface
6. Frontend component: Wherever the field is displayed
7. Tests: Add to existing test files
```

### Add a New API Endpoint

```
1. URL: apps/backend/apps/{app}/urls.py
2. View: apps/backend/apps/{app}/views.py
3. Serializer: apps/backend/apps/{app}/serializers.py
4. Service: apps/backend/apps/{app}/services.py (if business logic needed)
5. Permission: apps/backend/apps/core/permissions/ (if custom)
6. Frontend service: apps/frontend/services/{service}.ts
7. Frontend type: apps/frontend/types/{type}.ts
8. Tests: apps/backend/apps/{app}/tests/
```

### Change Task Behavior

```
Task model: apps/backend/apps/tasks/models.py
Task API: apps/backend/apps/tasks/views.py
Task business logic: apps/backend/apps/tasks/services.py
Task UI: apps/frontend/components/tasks/TaskDashboard.tsx, TaskCard.tsx
Task notifications: apps/backend/apps/notifications/signals.py (pre_save/post_save on Task)
Task permissions: apps/backend/apps/core/permissions/task_permissions.py
```

---

## 20. Troubleshooting

### Common Issues

**"All AI insight providers failed"**
- Check that at least one API key is set (GROQ_API_KEY, GEMINI_API_KEY, or OLLAMA_BASE_URL)
- Check Ollama is running: `ollama serve` in a separate terminal
- Check Groq rate limits (free tier: 12K tokens/min)

**Transcription stuck in "transcribing"**
- Check Celery worker is running: `celery -A config worker -l info`
- Check Redis is running: `redis-cli ping`
- Stuck tasks auto-recover after 45 minutes via `recover_stuck_transcriptions` beat task

**Upload fails silently**
- Check file size (250MB limit)
- Check MIME type is supported (mp3, wav, m4a, mp4, webm)
- Check `python-magic` and `mutagen` are installed

**Frontend can't reach backend**
- Check `NEXT_PUBLIC_API_URL` matches backend port (default 8001)
- Check CORS settings in `config/settings.py`
- Check backend is running on the expected port

**401 errors on every request**
- Check refresh token cookie exists
- Check `auth_valid` cookie is set
- Clear cookies and re-login

---

## 21. High-Risk Areas

These parts of the codebase require deep understanding before modification:

1. **AI Processing Pipeline** (`workers/tasks/ai_processing.py`) — Orchestrates the entire insight generation flow. Changes here affect task creation, email delivery, notifications.

2. **Transcription Pipeline** (`workers/transcription.py`, `services/transcription/`) — Complex async flow with provider fallback, chunking, and merge logic. Race conditions possible with `select_for_update()`.

3. **Authentication** (`apps/users/views.py`, `lib/api.ts`, `store/auth.ts`) — Token management, cookie handling, refresh flow. Changes here can lock out all users.

4. **Permission System** (`apps/core/permissions/`) — Object-level permissions are checked in views and services. Changes can create security holes.

5. **Database Models & Migrations** (`apps/*/models.py`) — Schema changes affect serializers, views, frontend types, and potentially break existing data.

6. **Celery Task Orchestration** — Task chains, retries, and state management. Changes can cause stuck tasks or data loss.

7. **File Storage** (`apps/meetings/upload_service.py`) — File naming, cleanup, and path management. Changes can break existing audio files.

---

## 22. Technical Debt

### Identified Items

| Item | Location | Impact | Safe to Remove? |
|------|----------|--------|-----------------|
| Empty `shared/` directory | `shared/contracts/`, `shared/types/` | Unused monorepo structure | Yes (if not planning to use) |
| Empty `hooks/` directory | `apps/frontend/hooks/` | No custom hooks implemented | Yes |
| Dead `PROTECTED_ROUTES` in middleware | `apps/frontend/middleware.ts` | Redundant with `isAppRoute` check | Yes |
| Hardcoded mock sessions in security page | `settings/security/page.tsx` | Misleading UI | No (placeholder page) |
| `db.sqlite3`, `dev.db`, `test_e2e.sqlite3` | `apps/backend/` | SQLite dev databases on disk | Yes (gitignored) |
| `PaginatedData<T>` duplicate type | `types/meeting.ts` | Duplicate of `PaginatedResults<T>` in `types/api.ts` | Yes |
| `_get_meeting` private import across apps | `tasks/views.py:11` | Private function used across app boundaries | Needs refactor |
| Inconsistent error response format | `integrations/views.py` | Some endpoints return plain string errors | Needs fix |
| No tests for tasks/notifications/search/settings | Multiple apps | Zero test coverage for 4 apps | Needs implementation |
| `hooks/` directory empty | `apps/frontend/hooks/` | No custom hooks | Needs implementation |

---

## 23. Documentation vs Code Inconsistencies

| Area | Documentation Says | Code Does | Consistent? |
|------|-------------------|-----------|-------------|
| Next.js version | "Next.js 14" (code-standards, ui-context, dev-architecture) | Next.js 15.5 | No |
| Transcription provider | "Groq Whisper" (architecture.md line 24, old refs) | AssemblyAI + Whisper fallback | No |
| AI provider | "Gemini only" (architecture.md, ai-pipeline.md) | Groq → Gemini → Ollama | No |
| Port configuration | "Backend on 8000" (env.example GOOGLE_REDIRECT_URI) | Backend on 8001 | No |
| API versioning | "All routes /api/v1/" (code-standards) | Mixed: some /api/v1/, some /api/ | No |
| Pagination format | "PaginatedResults" (code-standards) | Tasks/Users use manual pagination | No |
| Error format | "{code, message}" (code-standards) | Some endpoints return plain strings | No |
| Test coverage target | "70% minimum" (code-standards) | ~5% (2 test files for core apps) | No |
| Deployment | "University servers" (architecture.md) | Ubuntu server at 192.168.5.20 | Yes |
| Storage | "Filesystem" (architecture.md) | Filesystem with DB paths | Yes |
| Auth | "JWT" (architecture.md) | JWT with refresh tokens | Yes |

---

## 24. Complete System Map

```
                         ┌─────────────────────┐
                         │      Browser        │
                         │  (Next.js Client)   │
                         └──────────┬──────────┘
                                    │
                         ┌──────────▼──────────┐
                         │    Next.js 15       │
                         │    Frontend         │
                         │  (port 3000)        │
                         │                     │
                         │  ┌───────────────┐  │
                         │  │ Zustand Store │  │
                         │  │ (Auth State)  │  │
                         │  └───────────────┘  │
                         │  ┌───────────────┐  │
                         │  │ TanStack Query│  │
                         │  │ (Server State)│  │
                         │  └───────────────┘  │
                         │  ┌───────────────┐  │
                         │  │ Axios Client  │  │
                         │  │ (JWT Refresh) │  │
                         │  └───────────────┘  │
                         └──────────┬──────────┘
                                    │ REST API
                         ┌──────────▼──────────┐
                         │    Django 5.2       │
                         │    REST Framework   │
                         │  (port 8001)        │
                         │                     │
                         │  ┌───────────────┐  │
                         │  │ JWT Auth      │  │
                         │  │ (SimpleJWT)   │  │
                         │  └───────────────┘  │
                         │  ┌───────────────┐  │
                         │  │ DRF Views     │  │
                         │  │ (9 apps)      │  │
                         │  └───────────────┘  │
                         │  ┌───────────────┐  │
                         │  │ Permissions   │  │
                         │  │ (Object-level)│  │
                         │  └───────────────┘  │
                         └────┬───────┬────┬───┘
                              │       │    │
               ┌──────────────┘       │    └──────────────┐
               │                      │                    │
    ┌──────────▼──────────┐ ┌────────▼────────┐ ┌────────▼────────┐
    │    PostgreSQL       │ │     Redis       │ │   Filesystem    │
    │                     │ │                 │ │                 │
    │  Users, Meetings,   │ │  Celery Broker  │ │  Audio Files    │
    │  Tasks, Insights,   │ │  Celery Results │ │  Raw AI Output  │
    │  Notifications,     │ │  Session Cache  │ │  Media Storage  │
    │  Settings           │ │  Rate Limiting  │ │                 │
    └─────────────────────┘ └────────┬────────┘ └─────────────────┘
                                     │
                              ┌──────▼──────┐
                              │   Celery    │
                              │   Workers   │
                              └──────┬──────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                 │
         ┌──────────▼──────┐ ┌──────▼───────┐ ┌──────▼──────┐
         │ Transcription   │ │ AI Insights  │ │ Calendar    │
         │                 │ │              │ │ Sync        │
         │ AssemblyAI ──┐  │ │ Groq ──┐     │ │ Google      │
         │              │  │ │        │     │ │ Calendar    │
         │ Whisper ─────┘  │ │ Gemini─┤     │ │ API         │
         │ (fallback)      │ │        │     │ └─────────────┘
         └─────────────────┘ │ Ollama─┘     │
                             │ (fallback)   │
                             └──────────────┘
```

---

## Appendix: File Locations Quick Reference

| What | Where |
|------|-------|
| Frontend entry | `apps/frontend/app/layout.tsx` |
| App shell | `apps/frontend/app/app/layout.tsx` |
| Auth store | `apps/frontend/store/auth.ts` |
| API client | `apps/frontend/lib/api.ts` |
| Token management | `apps/frontend/lib/token.ts` |
| Meeting service | `apps/frontend/services/meeting.service.ts` |
| Task service | `apps/frontend/services/task.service.ts` |
| Settings service | `apps/frontend/services/settings.service.ts` |
| Frontend types | `apps/frontend/types/` |
| Django settings | `apps/backend/config/settings.py` |
| URL routing | `apps/backend/config/urls.py` |
| Celery config | `apps/backend/config/celery.py` |
| Health check | `apps/backend/config/views.py` |
| Meeting model | `apps/backend/apps/meetings/models.py` |
| Task model | `apps/backend/apps/tasks/models.py` |
| Insight models | `apps/backend/apps/insights/models.py` |
| User model | `apps/backend/apps/users/models.py` |
| Permissions | `apps/backend/apps/core/permissions/` |
| Access control | `services/access_control.py` |
| AI manager | `services/ai/manager.py` |
| AI providers | `services/ai/providers/` |
| AI prompts | `services/ai/prompts/meeting_analysis.py` |
| Transcription manager | `services/transcription/manager.py` |
| Transcription providers | `services/transcription/assemblyai.py`, `whisper_provider.py` |
| Celery workers | `workers/transcription.py`, `workers/tasks/` |
| Notification signals | `apps/notifications/signals.py` |
| Notification tasks | `apps/notifications/tasks.py` |
| Email templates | `apps/notifications/templates/emails/` |
| Google OAuth | `apps/integrations/services/google/` |
| Search service | `services/search_service.py` |
| Deploy script | `infra/scripts/deploy.sh` |
| Nginx config | `infra/nginx/echotask.conf` |
| Systemd services | `infra/deployment/` |
| Environment template | `.env.example` |
| Domain glossary | `CONTEXT.md` |
| Architecture docs | `context/architecture.md`, `context/database-design.md`, etc. |
| Feature specs | `context/specs/` |
| ADRs | `docs/adr/` |
