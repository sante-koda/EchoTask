# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Unit 07: TBD

## Current Goal

- TBD

## Completed

- Unit 01: Project Foundation & Monorepo Setup
- Unit 02: Public Landing Page
- Unit 03: Authentication System + App Shell
- Unit 04: Meeting Creation & List — meeting model, CRUD endpoints, meeting dashboard with cards/search/filter/pagination, and New Meeting dialog
- Unit 05: Audio Upload + Meeting Session Storage — Meeting model extended with upload fields, upload validation service (MIME type, size, corruption checks via python-magic/mutagen), upload API endpoint (POST /api/meetings/{id}/upload/), Celery processing pipeline (queued→transcribing→analyzing→completed), 6 frontend upload components (UploadDropzone, UploadProgress, FileInformation, ProcessingStatusBadge, ProcessingTimeline, AudioUploadCard), Meeting Detail page with upload integration, media serving configured, backend dependencies (python-magic, mutagen, Pillow) and frontend dependencies (react-dropzone, sonner) installed
- Unit 06: Whisper Transcription Pipeline Parts 1 & 2 — ProcessingStatus extended with TRANSCRIBED and AI_PENDING states, Transcript model (meeting FK, status, language, whisper_model, transcription_version, duration, confidence, raw output path, timestamps), TranscriptSegment model (transcript FK, segment_index, start/end time, text, speaker_label, confidence), migration 0004 applied, workers/transcription.py dedicated Celery task with FFmpeg audio normalization (16kHz mono PCM WAV), faster-whisper integration (WHISPER_MODEL env configurable, auto language detection, raw JSON output stored at MEDIA_ROOT/transcriptions/raw/{id}/raw_whisper_output.json), Transcript + TranscriptSegment creation in atomic transaction, meeting lifecycle: UPLOADED→QUEUED→TRANSCRIBING→TRANSCRIBED→AI_PENDING, 3 retries with exponential backoff (30s/60s/120s), temp file cleanup on completion/failure, admin registration for new models, transcript API endpoints (GET /api/meetings/{id}/transcript/, GET /api/meetings/{id}/transcript/segments/, GET /api/meetings/{id}/processing-status/), dependencies added (torch, torchaudio, ffmpeg-python, django-celery-results, django-celery-beat), django_celery_results + django_celery_beat in INSTALLED_APPS, architecture docs updated, database-design.md updated, ai-pipeline.md updated, code-standards.md updated, ai-docs/system-overview.md created, CHANGELOG.md and development-roadmap.md created

## In Progress

- None yet.

## Unit 05 Implementation Summary

### Backend

- Extended Meeting model with upload fields: original_filename, storage_path, mime_type, file_size, duration_seconds, upload_status, processing_status, uploaded_at, processing_started_at, processing_completed_at, processing_error
- Added UploadStatus (none/pending/uploaded/failed) and ProcessingStatus (none/uploaded/queued/transcribing/analyzing/completed/failed) TextChoices
- Added database indexes on processing_status and upload_status
- Created migration 0002 with all new fields and indexes
- Created upload_service.py with: MIME-type validation via python-magic (allowed: mp3, wav, m4a, mp4, webm), 250 MB size limit, empty/corrupted file rejection, mutagen-based duration detection, filename sanitization (directory traversal prevention), unique UUID-based storage paths, sha256 content hashing during write, files stored under `MEDIA_ROOT/meetings/{meeting_id}/{uuid}.{ext}`
- Created upload_serializer.py with FileField for multipart upload
- Created upload_view.py: POST /api/meetings/{meeting_id}/upload/ — authenticates user, verifies ownership via IsMeetingOwnerOrAdmin, validates upload via upload_service, stores file to filesystem, updates meeting record, enqueues Celery task, returns full meeting state in the standard {success, data, error} format
- Created tasks.py: Celery shared_task process_meeting_audio — marks meeting as QUEUED → TRANSCRIBING → ANALYZING → COMPLETED with timestamps, retries up to 3 times on failure, updates processing_error on failure
- Added static() media serving to config/urls.py for DEBUG mode
- Updated admin.py with upload/processing status filters and display
- Updated serializers.py with all new upload fields as read-only
- Installed backend dependencies: python-magic, mutagen, Pillow

### Frontend

- Installed dependencies: react-dropzone, sonner
- Updated types/meeting.ts with UploadStatus, ProcessingStatus types and all upload fields on Meeting interface
- Created components/meetings/ directory with 6 single-responsibility components:
  - ProcessingStatusBadge.tsx — badge showing processing stage with animated icon; supports all 7 processing states with themed colors (info/warning/accent/success/error)
  - UploadDropzone.tsx — drag-and-drop zone with react-dropzone; validates file type and size client-side before upload; shows drag-over feedback, rejection errors, disabled state
  - UploadProgress.tsx — animated progress bar (Framer Motion) with uploading/completed/failed states; shows file name, percentage, error message
  - FileInformation.tsx — displays filename, MIME type, file size (formatted), duration (formatted) with Lucide icons
  - ProcessingTimeline.tsx — visual pipeline timeline with 5 stages (uploaded → queued → transcribing → analyzing → completed); shows done/current/pending/failed states per stage with animated spinner on current
  - AudioUploadCard.tsx — orchestrating component managing the upload lifecycle (idle → uploading → completed/failed); integrates UploadDropzone, UploadProgress, FileInformation, ProcessingTimeline, ProcessingStatusBadge; uses axios multipart POST with onUploadProgress callback; includes toast notifications via sonner; supports retry after failure; auto-reveals processing timeline after successful upload
- Added <Toaster /> from sonner to app/providers.tsx
- Created /app/meetings/[id]/page.tsx — Meeting Detail page with back navigation, meeting header/metadata, AudioUploadCard, future transcript placeholder, future AI insights placeholder; loading skeleton and error+retry states
- Updated meetings list page: "Open Meeting" button now links to /app/meetings/{id} via next/link

### Design decisions

- Upload endpoint uses standard {success, data, error} API response format consistent with existing endpoints
- Celery task imported lazily inside upload_view.post() to avoid circular import at module level
- Files stored at MEDIA_ROOT/meetings/{uuid_meeting_id}/{uuid_unique}.{ext} with sha256 integrity
- Meeting ownership enforced via existing IsMeetingOwnerOrAdmin permission class
- media/ directory was already in .gitignore — no change needed
- MEDIA_ROOT defaults to backend/media/ via settings, configurable via MEDIA_ROOT env var

## Architecture Decisions (New)

- Authentication uses JWT with djangorestframework-simplejwt; access tokens in memory (Zustand), refresh tokens in HTTP-only cookies
- Custom User model (UUID PK, email as unique identifier, role field with admin/member choices)
- Auth endpoints: register, login, logout, refresh, me — all under `/api/auth/`
- Frontend uses Zustand for auth state management, axios with request/response interceptors for automatic token refresh
- Protected routes use Next.js middleware (cookie check) + client-side auth guard (layout-level init)
- Refresh tokens stored as HTTP-only cookies with path restriction to `/api/auth/`
- Login/register pages are standalone (no landing page header/footer)
- App shell layout persists across all `/app/*` routes: collapsible sidebar (60px/240px) + top nav + main workspace
- Dashboard uses demo/placeholder data for stats, recent meetings, AI insights, activity feed, and upcoming tasks
- Sidebar navigation items: Dashboard, Meetings, Tasks, Insights, Notifications, Settings
- Meeting model uses UUID PK, TextChoices for status/type, ForeignKey to User as created_by
- Meeting API uses DRF ModelViewSet with custom pagination (20/page), DjangoFilterBackend for status filter, SearchFilter for title search, OrderingFilter for sort
- Meeting permissions: IsMeetingOwnerOrAdmin — users see only own meetings, admins can view all but not edit/delete others'
- API responses wrapped in standard {success, data, error} format
- Status transitions enforced via MeetingService with explicit valid transition mapping
- Frontend meetings page uses TanStack Query for data fetching, date-fns for date formatting
- New Meeting dialog built as modal (not separate page) with type-dependent validation
- Meeting cards use Lucide icons, design tokens from globals.css, skeleton loading states
- Two distinct empty states: zero meetings (with CTA) and no search results (without CTA)
- Installed django-filter for backend filtering, @tanstack/react-query and date-fns for frontend

## Open Questions

- None yet.

## Architecture Decisions

- Monorepo managed by pnpm workspaces + Turborepo
- Frontend: Next.js 15 with App Router, TypeScript, Tailwind CSS
- Backend: Django 5.2 + DRF, managed with uv
- Python env: uv for dependency management
- Database: PostgreSQL 17
- Cache/Broker: Redis 8.x, Celery 5.5.x
- Python linting/formatting: Ruff, Black, isort, mypy
- Pre-commit hooks for code quality enforcement

## Session Notes

- Unit 01 fully implemented: monorepo structure, frontend (Next.js 15 + TypeScript + Tailwind), backend (Django 5.2 + DRF + Celery + Redis), PostgreSQL config, health endpoint, API docs (Swagger/ReDoc), code quality tooling (Ruff, Black, isort, mypy, ESLint, Prettier), pre-commit, .env.example, .editorconfig, .gitignore, README
- Unit 02 fully implemented across all 4 phases:
  - Phase 1: Landing page foundation — sticky nav, hero, workflow, AI, features, comparison, architecture, FAQ, CTA, footer sections created
  - Phase 2: Mockup library — BrowserFrame, DashboardMockup, MeetingMockup, TranscriptMockup, AIInsightsMockup, TaskBoardMockup, NotificationMockup, MockupCard, MockupSection, sample-data
  - Phase 3: Integration — placeholders replaced with real mockups, navigation connected, marketing content populated, CTA buttons configured
  - Phase 4: Polish — Framer Motion scroll-reveal animations, dark/light theme via next-themes, semantic HTML, aria labels, SEO metadata, Open Graph + Twitter cards, responsive layout across all sections, Lucide React icons, design tokens applied from ui-context.md
- Note: ESLint has a pre-existing configuration issue with eslint-config-next missing .js extension — not caused by Unit 02 changes
- Unit 03 fully implemented:
  - Backend: Custom User model (UUID PK, email unique, role admin/member), JWT auth via simplejwt, 5 auth endpoints (register/login/logout/refresh/me), permission classes (IsAdminUser, IsMeetingParticipant, IsTaskOwner), refresh token stored as HTTP-only cookie
  - Frontend: Zustand auth store, axios interceptor for auto-refresh, login page with zod+react-hook-form, register page, protected route middleware (cookie check), app shell (collapsible sidebar + top nav + dashboard), dashboard with demo data (stats, meetings, AI insights, activity, tasks), landing page header Login link updated to /login
- Local authentication CORS settings were tightened to allow explicit frontend origins for login/register flows while keeping credentialed requests enabled.
- Unit 04 fully implemented:
  - Backend: Meeting model with UUID PK, TextChoices for meeting_type (instant/scheduled/imported) and status (draft/scheduled/recording/processing/completed/archived), ForeignKey to User (created_by), nullable DateTime fields for scheduled/actual start/end, timezone string, created_at/updated_at
  - Backend: MeetingSerializer with title validation (3-200 chars), description limit (5000), type-dependent scheduling validation (scheduled type requires start/end)
  - Backend: MeetingViewSet with CRUD, pagination (20/page), status filter, title search (case-insensitive), ordering (created_at DESC)
  - Backend: IsMeetingOwnerOrAdmin permission — users access own meetings only, admins view any but cannot edit/delete others'
  - Backend: MeetingService with valid status transition mapping (Draft→Scheduled, Scheduled→Recording, Recording→Processing, Processing→Completed, Completed→Archived)
  - Backend: Registered meetings API at /api/meetings/, added django_filters to INSTALLED_APPS
  - Frontend: Meetings dashboard at /app/meetings with header (title + count + New Meeting button), title search bar, filter chips (All/Draft/Scheduled/Recording/Processing/Completed/Archived)
  - Frontend: Meeting cards with title, truncated description, type badge, status badge, created date, scheduled date, owner, Open Meeting button
  - Frontend: New Meeting dialog (modal) with title, description, meeting type, conditional schedule fields, timezone selector, validation before submit
  - Frontend: Loading skeletons, two empty states (no meetings with CTA / no results without CTA), error state with retry
  - Frontend: Pagination controls (Previous/Next, page X of Y)
  - Frontend: TanStack Query for data fetching and cache invalidation, date-fns for date formatting
  - Dependencies: django-filter (backend), @tanstack/react-query + date-fns (frontend)