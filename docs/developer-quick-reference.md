# EchoTask — Developer Quick Reference

Concise cheat sheet for navigating and modifying the EchoTask codebase. See [developer-guide.md](./developer-guide.md) for full explanations.

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | Next.js (App Router) | 15.5 |
| UI | React, Tailwind CSS 4, Radix UI | 19 |
| State | Zustand (client), TanStack Query (server) | 5, 5 |
| Forms | React Hook Form + Zod | 7, 4 |
| Backend | Django + DRF | 5.2 |
| Database | PostgreSQL | 16 |
| Queue | Celery + Redis | 5, 7 |
| Transcription | AssemblyAI (primary), Whisper (fallback) | — |
| AI | Groq (primary), Gemini (secondary), Ollama (local) | — |

---

## Ports

| Service | Port |
|---------|------|
| Frontend | 3000 |
| Backend | 8001 |
| Redis | 6379 |
| PostgreSQL | 5432 |

---

## Running the App

```bash
# Backend
cd apps/backend
python manage.py migrate
python manage.py runserver 8001

# Frontend
cd apps/frontend
npm run dev

# Celery worker
celery -A config worker -l info

# Celery beat (periodic tasks)
celery -A config beat -l info
```

---

## Project Structure (Key Paths)

```
apps/
├── frontend/
│   ├── app/
│   │   ├── layout.tsx              # Root layout (ThemeProvider)
│   │   ├── providers.tsx           # QueryClientProvider + Toaster
│   │   ├── page.tsx                # Landing page (public)
│   │   ├── login/page.tsx          # Login
│   │   ├── register/page.tsx       # Register
│   │   └── app/                    # Authenticated shell
│   │       ├── layout.tsx          # Sidebar + auth guard
│   │       ├── dashboard/page.tsx  # Dashboard
│   │       ├── meetings/           # Meeting list + detail
│   │       ├── tasks/              # Task list + detail
│   │       ├── insights/           # AI insights
│   │       ├── search/             # Global search
│   │       ├── notifications/      # Notifications
│   │       └── settings/           # Settings hub + sub-pages
│   ├── components/
│   │   ├── meetings/ai/            # IntelligencePanel, TasksList, InsightItem
│   │   ├── meetings/               # AudioUploadCard, ProcessingStatusBadge
│   │   ├── transcript/             # TranscriptViewer, AudioPlayer
│   │   ├── tasks/                  # TaskDashboard, TaskCard
│   │   └── layout/                 # Sidebar, TopNav, MobileNav
│   ├── services/                   # API service functions
│   ├── types/                      # TypeScript interfaces
│   ├── store/auth.ts               # Zustand auth store
│   └── lib/api.ts                  # Axios instance + interceptors
│
├── backend/
│   ├── config/
│   │   ├── settings.py             # Django settings
│   │   ├── urls.py                 # API routing
│   │   └── celery.py               # Celery config
│   ├── apps/
│   │   ├── users/                  # Auth, User model
│   │   ├── meetings/               # Meeting, Transcript, TranscriptSegment
│   │   ├── tasks/                  # Task, TaskActivity
│   │   ├── insights/               # MeetingInsight, ExtractedTask, Decision, Risk, Question, FollowUp
│   │   ├── notifications/          # Notification, signals, email tasks
│   │   ├── integrations/           # Google OAuth, Calendar, Meet
│   │   ├── search/                 # Search endpoint
│   │   ├── settings/               # User preferences (4 models)
│   │   └── core/permissions/       # Object-level permissions
│   └── services/
│       ├── ai/                     # InsightManager, providers, prompts, validators
│       ├── transcription/          # TranscriptionManager, AssemblyAI, Whisper
│       ├── access_control.py       # Queryset filtering
│       └── search_service.py       # Full-text search
│
├── workers/
│   ├── transcription.py            # transcribe_meeting, poll_transcription
│   └── tasks/
│       ├── ai_processing.py        # process_ai_insights
│       └── calendar_sync.py        # sync_google_calendar
│
└── infra/                          # deploy.sh, nginx, systemd
```

---

## API Envelope Format

All endpoints return:
```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```
Error:
```json
{
  "success": false,
  "data": null,
  "error": { "code": "NOT_FOUND", "message": "..." }
}
```

---

## Key Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/login/` | Login (returns access token + cookie) |
| POST | `/api/auth/register/` | Register (auto-login) |
| POST | `/api/auth/refresh/` | Refresh access token |
| POST | `/api/auth/logout/` | Blacklist refresh token |
| GET | `/api/meetings/` | List meetings (paginated, filtered) |
| POST | `/api/meetings/` | Create meeting |
| POST | `/api/meetings/{id}/upload/` | Upload audio (multipart) |
| GET | `/api/meetings/{id}/transcript/` | Get transcript |
| GET | `/api/meetings/{id}/insights/` | Get AI insights |
| GET | `/api/tasks/` | List tasks (paginated) |
| PATCH | `/api/tasks/{id}/status/` | Update task status |
| PATCH | `/api/tasks/{id}/assignment/` | Update assignment |
| GET | `/api/search/?q=...` | Global search |
| GET | `/api/v1/settings/` | Get user preferences |
| PATCH | `/api/v1/settings/` | Update preferences |
| GET | `/health` | Health check |

---

## Authentication Flow

```
Login → POST /api/auth/login/ → {user, access_token}
  → Store access token in memory (lib/token.ts)
  → Set auth_valid cookie
  → Middleware checks cookie for /app/* routes

Request → Axios interceptor adds Authorization: Bearer <token>
  → 401 → Refresh via POST /api/auth/refresh/ (cookie)
  → New token stored in memory
  → Retry original request

Logout → POST /api/auth/logout/ → Blacklist refresh token → Clear cookies → Redirect /login
```

---

## Processing Pipeline

```
Upload Audio
  → process_meeting_audio (Celery)
    → transcribe_meeting
      → TranscriptionManager.transcribe()
        → AssemblyAI (primary) → Whisper (fallback)
      → Save Transcript + TranscriptSegments
    → poll_transcription (polls until done)
    → process_ai_insights
      → InsightManager.generate()
        → Groq → Gemini → Ollama (failover)
      → Save ExtractedTask, Decision, Risk, Question, FollowUp
      → Send emails for assigned tasks
      → Send "meeting_processed" notification
```

**ProcessingStatus states:**
```
none → uploaded → queued → transcribing → transcription_submitted
  → transcription_processing → transcribed → ai_pending → analyzing
  → validating → insights_ready → completed
                                            → failed (from any active state)
```

---

## Modifying Common Things

### Add a field to Meeting

1. `apps/backend/apps/meetings/models.py` → add to `Meeting`
2. `python manage.py makemigrations meetings`
3. `apps/backend/apps/meetings/serializers.py` → add to serializer
4. `apps/frontend/types/meeting.ts` → add to `Meeting` interface
5. Frontend component where field is displayed

### Add a new API endpoint

1. `apps/backend/apps/{app}/urls.py` → add route
2. `apps/backend/apps/{app}/views.py` → add view
3. `apps/backend/apps/{app}/serializers.py` → add serializer
4. `apps/backend/apps/{app}/services.py` → business logic
5. `apps/frontend/services/{service}.ts` → frontend service
6. `apps/frontend/types/{type}.ts` → TypeScript type

### Change AI provider

1. `services/ai/providers/` → add provider class
2. `services/ai/manager.py` → add to failover chain
3. `config/settings.py` → add API key env var
4. `.env.example` → document new variable
5. `services/ai/tests/test_providers.py` → add tests

### Change transcription provider

1. `services/transcription/` → add provider class
2. `services/transcription/manager.py` → add to chain
3. `config/settings.py` → add config
4. `workers/transcription.py` → update task logic

---

## Permissions Quick Reference

| Resource | View | Edit | Delete |
|----------|------|------|--------|
| Meeting | Owner, participant, admin | Owner, admin | Owner, admin |
| Task | Owner, participant, assigned, admin | — | — |
| Task status | Assigned user, admin | — | — |
| Task assignment | Meeting creator, admin | — | — |
| Insight | Owner, participant, admin | — | — |
| Notification | Recipient, admin | — | — |

---

## Key Services

| Service | File | Purpose |
|---------|------|---------|
| `InsightManager` | `services/ai/manager.py` | AI failover orchestration |
| `PromptEngine` | `services/ai/prompts/meeting_analysis.py` | Build analysis prompts |
| `TranscriptionManager` | `services/transcription/manager.py` | STT failover orchestration |
| `AssemblyAIProvider` | `services/transcription/assemblyai.py` | AssemblyAI API |
| `WhisperProvider` | `services/transcription/whisper_provider.py` | Local Whisper |
| `accessible_meetings` | `services/access_control.py` | Queryset filtering |
| `SearchService` | `services/search_service.py` | Full-text search |
| `upload_service` | `apps/meetings/upload_service.py` | File validation + storage |

---

## Environment Variables

**Must set:**
- `SECRET_KEY` — Django secret
- `DATABASE_URL` — PostgreSQL connection
- `REDIS_URL` — Redis connection
- `ASSEMBLYAI_API_KEY` — Transcription

**Optional (at least one AI key needed):**
- `GROQ_API_KEY` — Primary AI provider
- `GEMINI_API_KEY` — Secondary AI provider
- `OLLAMA_BASE_URL` — Local fallback AI

**Optional:**
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google integration
- `ENABLE_LOCAL_TRANSCRIPTION_FALLBACK` — Enable Whisper fallback
- `WHISPER_MODEL_SIZE` — Whisper model (default: base.en)

---

## Testing

```bash
# Backend
cd apps/backend && python manage.py test

# Specific app
python manage.py test apps.users
python manage.py test apps.meetings
python manage.py test services.ai
```

**Coverage gaps:** No tests for tasks, notifications, search, settings, workers, or frontend.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "All AI providers failed" | Check API keys or ensure Ollama is running (`ollama serve`) |
| Transcription stuck | Check Celery worker running; auto-recovers after 45min |
| Upload fails | Check file size (250MB max), MIME type, python-magic installed |
| 401 on every request | Clear cookies, re-login |
| Frontend can't reach backend | Check `NEXT_PUBLIC_API_URL` (default http://localhost:8001) |

---

## Inconsistencies to Know About

- Next.js is **15**, docs say 14
- AI has **3 providers** (Groq/Gemini/Ollama), docs say Gemini only
- Transcription uses **AssemblyAI + Whisper fallback**, docs say Groq Whisper
- Backend runs on **8001**, some docs say 8000
- API routes are **mixed** (`/api/` and `/api/v1/`), not fully versioned
- Test coverage is **~5%**, target is 70%
