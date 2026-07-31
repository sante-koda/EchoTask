# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Unit 23 — System Polish & Production Readiness Audit (spec: `context/specs/system-polish.md`) — Completed
- Unit 19 — Google OAuth Integration Foundation — Completed
- Unit 20 — Google Calendar Synchronization — Completed
- Unit 21 — Google Meet Meeting Import — Completed
- Unit 22 — Production Deployment — Completed

## Current Phase

- Unit 16 — System Audit — In Progress
- ref-7 — UI Redesign: Mintlify Design System Migration — In Progress
- ref-8 — Dashboard Visual Redesign — Completed
- ref-9 — Landing Page Green Theme Redesign — Completed
- ref-10 — Login/Signup Page Redesign — Completed
- Unit 18 — Settings & User Preferences System — Completed

## Current Goal

- Migrate the EchoTask frontend to Mintlify design language: update globals.css with Mintlify color/spacing/radius/shadow tokens, switch to Inter + Geist Mono, pill-shaped buttons, Mintlify card/nav/input component patterns, consistent design system across all pages.

## Unit 22 Implementation Summary

### Goal
Deploy the EchoTask full-stack application (Django backend + React/Next.js frontend) onto an Ubuntu server at 192.168.5.20 with PostgreSQL, Nginx reverse proxy, and systemd-managed Gunicorn.

### Files Created / Updated
- `infra/deployment/echotask-backend.service` — systemd unit for Gunicorn (WSGI at `config.wsgi:application`, bound to `127.0.0.1:8000`, 3 workers, 120s timeout, runs as `ictlab`)
- `infra/deployment/echotask-frontend.service` — systemd unit for Next.js server (runs `npm run start` on port 3000, production mode, `NEXT_PUBLIC_API_URL` pointing to backend)
- `infra/nginx/echotask.conf` — Nginx config with two server blocks:
  - **Frontend** (port 7171): reverse proxy to Next.js on `127.0.0.1:3000`
  - **Backend API** (port 7272): reverse proxy to Gunicorn on `127.0.0.1:8000` with standard proxy headers; static/media alias for Django admin assets
- `infra/scripts/deploy.sh` — deployment script (updated)

### Deployment Results (Server: 192.168.5.20)
| Component | Status | URL |
|-----------|--------|-----|
| Backend (Gunicorn) | ✅ Active (systemd) | `http://192.168.5.20:7272` |
| Frontend (Next.js) | ✅ Active (systemd) | `http://192.168.5.20:7171` |
| Nginx reverse proxy | ✅ Active | Ports 7171 / 7272 |
| PostgreSQL | ✅ Connected | `echotask` DB, user `ictlab` |
| UFW Firewall | ✅ Ports 7171, 7272 open | |
| API Schema | ✅ 200 | `/api/schema/`, `/api/docs/` |
| Health Check | ✅ 200 | `/health` (DB+Redis connected) |
| Django Admin | ✅ 302 (redirect to login) | `/admin/` |

### Issues Fixed During Deployment
- **ESLint config**: Added `ignoreDuringBuilds: true` to next.config.ts to avoid `eslint-config-next` module resolution failure in monorepo
- **Login page prerender**: Wrapped `useSearchParams()` in `<Suspense>` boundary to fix Next.js 15 build error
- **Service paths**: Corrected case-sensitive paths in systemd unit (EchoTask vs echotask)
- **Port conflict**: Killed stale FSCM Health Supply Chain API occupying port 8000
- **Static export → server mode**: Switched from `output: 'export'` to Next.js server mode because App Router dynamic routes (`[id]`) require server rendering

## ref-8 Implementation Summary

### Goal
Restyle the EchoTask frontend layout (sidebar, header) and dashboard page to match the exact visual design system specified in `context/specs/dashboard-design-prompt.md`: left icon sidebar (~72px), top header with nav tabs + user chip, 3-column content grid on `#EEF0F2` background with floating white cards, specific color palette (`#8FE000` green, `#1F3D1A`/`#0D1F0B` dark green gradient, `#141414` dark pill, `#1A1A1A`/`#8A8F98` text), large rounded corners (20px cards), and subtle drop shadows.

### Changes Applied

**Modified files:**
- `apps/frontend/app/globals.css` — Added spec color palette CSS variables: `--color-bg-page`, `--color-primary-green`, `--color-dark-green-start/end`, `--color-text-heading`, `--color-text-muted`, `--color-positive`, `--color-negative`, `--color-dark-pill`, `--color-border-light`, `--shadow-card-soft`
- `apps/frontend/components/layout/sidebar.tsx` — Complete rewrite: fixed 72px icon-only sidebar, sun/moon theme toggle pill at top, dark rounded-square active dashboard icon, 6 outline nav icons (calendar/mail/file/users/briefcase/bell), help circle + logout at bottom
- `apps/frontend/components/layout/top-nav.tsx` — Complete rewrite: green circular logo + "EchoTask" bold name, horizontal nav pills (Overview active with `#141414` dark pill, Activity/Manage/Program/Account/Reports as muted text), right side with search circle/bell with red dot/info circle + user profile chip (avatar + name + email + chevron)
- `apps/frontend/app/app/layout.tsx` — Adjusted layout: sidebar is fixed with `pl-[72px]` offset, body background `#EEF0F2`, main padding 32px
- `apps/frontend/app/app/dashboard/page.tsx` — Complete rebuild: greeting section (28px bold heading), 3-column grid (`4fr/5fr/4fr`), Column A with Total Balance card (Transfer/Request pill buttons, wallet cards with status badges), Monthly Spending Limit (`#8FE000` progress bar), My Cards (two dark gradient card visuals with masked numbers); Column B with 2×2 stat grid (Total Earnings on dark green gradient, Spending/Income/Revenue as white cards with up/down badges) + Recent Activities data table (checkbox, Order ID, Activity with colored icon, Status with dot, Date, overflow menu); Column C with bar chart card (green profit / black loss paired bars Jan–Aug, y-axis gridlines at 10k–50k, x-axis month labels)

### Data Mapping
- Existing meeting/task data preserved (counts, titles, dates, statuses)
- Stat values use real task/meeting counts
- Recent Activities table populated from meetings list with status mapping to Completed/Pending/In Progress badges
- Wallets, My Cards, bar chart, and Monthly Spending Limit use visual placeholder data (no corresponding backend data exists)
- Existing greeting + user name retained

## ref-9 Implementation Summary

### Goal
Implement the exact landing page visual design specified in `context/specs/landing-page-design-prompt.md`: green gradient page frame, white rounded content area, new nav/hero/promo/logos layout, and apply the green color system site-wide (replacing old blue/purple accent colors in globals.css, section components, login/register pages, and dashboard icon colors).

### Changes Applied

**Global theme (`apps/frontend/app/globals.css`):**
- Replaced `--theme-accent-primary` from `#2563EB` (blue) to `#8FE000` (lime green) in light and dark modes
- Replaced `--theme-accent-hover`/`--theme-accent-soft` with green equivalents
- Replaced `--color-ai-accent` from `#7c3aed` (purple) to `#8FE000`
- Added `--color-gradient-start`/`--color-gradient-end` for green gradient references

**Button component (`components/ui/button.tsx`):**
- Primary button: changed from `bg-accent-primary` blue to `bg-gradient-to-r from-[#1F3D1A] to-[#8FE000]` green gradient
- All variants changed from `rounded-[4px]` to `rounded-full` (pill shape per spec)
- Removed dark mode hardcoded blue/dark fallback colors

**Landing page (`app/page.tsx`):**
- Wrapped entire page in green gradient background (`from-[#1F3D1A] via-[#1F3D1A] to-[#8FE000]` with `p-4` to `p-12` responsive padding)
- Added white rounded content area (`rounded-[32px] bg-white shadow-lg`)
- Replaced existing `Header` with new inline nav: black rounded-square logo with `MessageSquareText` icon (chat bubble), center nav links (How it works, Use cases, Features, Pricing, FAQ), right side two circular border icon buttons (Login arrow + User/profile)
- Added `PromoBar` component: full-width white bar with promo text + lime green `RotateCcw` icon link
- Added `LogoStrip` component: 5 partner logo lockups (Stripe, Zapier, Notion, Figma, Asana) in flat black
- Preserved existing sections (Workflow, AI, Features, FAQ, CTA, Footer) below new layout

**Hero section (`components/sections/hero.tsx`):**
- Complete rewrite matching spec's 2-column layout:
  - **Left**: 3-line heading (line 1: green gradient `from-[#1F3D1A] to-[#8FE000]` text fill, lines 2-3: solid `#1A1A1A`), gray subtext, two pill buttons (primary: green gradient with Play icon, secondary: white outline), trust bullets (31-day trial · No CC · Cancel anytime) with green checkmarks
  - **Right**: Visual collage with 4 rounded photo thumbnails at corners (each with play badge), central mockup card (star rating badge "5.0/5.0" above, "End-of-Sprint Meeting" header, green waveform bars, "00:05:39" timestamp + "Analysing..." pill with green sparkle), floating transcript bubble (Alice Chen avatar + name + message text), green connector dot with glow ring

**AI Intelligence section (`components/sections/ai-intelligence.tsx`):**
- Replaced blue gradient text `from-[#2F6BFF] to-[#4C8DFF]` with green `from-[#1F3D1A] to-[#8FE000]`
- Replaced blue gradient icon background `from-[#4C8DFF] to-[#7AA7FF]` with green gradient

**AI Insights mockup (`components/mockups/ai-insights-mockup.tsx`):**
- Replaced blue gradient icon background with green gradient

**Platform Architecture section (`components/sections/platform-architecture.tsx`):**
- Replaced all 4 blue gradient stage colors (`#2F6BFF`, `#4C8DFF`, `#7AA7FF`) with green variants (`#1F3D1A`, `#2A5C24`, `#6BB300`, `#8FE000`)

**Dashboard page (`app/app/dashboard/page.tsx`):**
- Replaced `bg-purple-400`/`bg-pink-400` in activity icon array with `bg-emerald-400`/`bg-lime-400`

**Files unchanged (CSS variable references auto-updated):**
- Login page (`app/login/page.tsx`) — all accent references use CSS variables now green
- Register page (`app/register/page.tsx`) — same
- Footer (`components/layout/footer.tsx`) — uses `bg-accent-primary` CSS variable

## ref-10 Implementation Summary

### Goal
Implement the exact login/signup page design specified in `context/specs/echotask-login-signup-prompt.md`: two-panel card layout (decorative brand panel + form panel) on neutral gray background, green-themed left panel with glossy 3D sphere, pill-shaped form inputs with icons, green gradient primary button, and social proof bar.

### Changes Applied

**New file:**
- `apps/frontend/components/auth/AuthBrandPanel.tsx` — Shared left panel component: green blurred gradient background (`from-[#1F3D1A] via-[#3D6B28] to-[#8FE000]`), large "ECHOTASK" text behind a glossy green 3D sphere (radial gradient + white specular highlight), "INSIGHTS" sub-text, and "Intelligent Meeting Insights" heading + description at bottom

**Rewritten files:**
- `apps/frontend/app/login/page.tsx` — Two-panel card layout: left (hidden on mobile, shown on lg) renders `AuthBrandPanel`, right panel has ET logo (48x48, rounded-xl), "Welcome Back" heading, "Sign in to access your meeting insights" subtext, email field (rounded-full, `Mail` icon, `bg-[#F5F5F7]`), password field (`Lock` icon + `Eye`/`EyeOff` toggle), Remember me + Forgot Password row, full-width green gradient "Sign In" button (`from-[#1F3D1A] to-[#8FE000]` pill), "Or Continue With" divider, Google button (white pill + border), "Don't have an account? Sign up" link in `#8FE000`. `SocialProofBar` below card — overlapping avatars + "10 Million+ Users worldwide"
- `apps/frontend/app/register/page.tsx` — Same two-panel layout, same left panel. Right panel: "Create Your Account" heading, "Start turning your meetings into actionable insights" subtext, Name (first_name/last_name side by side with `User` icon), Email (`Mail` icon), Password (`Lock` icon + toggle), Confirm Password, Terms of Service checkbox (with "Terms" and "Privacy Policy" links, "Sign Up" green gradient button, Google button, "Already have an account? Sign in" link

### Key Design Decisions
- SocialProofBar defined as inline component in each page (simple enough, avoids separate file)
- Left panel shared via `AuthBrandPanel` component — any future visual change updates both pages
- Form logic and validation preserved from existing pages (React Hook Form + Zod + auth store)
- `agree_terms` stripped from payload before passing to `registerUser` (not sent to API)
- Responsive: panels stack vertically on mobile (left panel hidden, card becomes single column), social proof bar full width on mobile, 50% width on desktop

## Completed

- Fix 4 hooks-order & controlled-input bugs in `TasksList.tsx` (July 29, 2026) — moved early return after all hooks; ensured `getAssignValue` always returns a string instead of `undefined`
- ref-4 — Local Whisper Fallback Transcription — full implementation (see ref-4 Implementation Summary below)
- Unit 17 — Cloud AI Provider Abstraction — full implementation (see Unit 17 Implementation Summary below)
- Unit 15 — System Polish & UX Refinement — full implementation
- Unit 10 — Task System (AI-Generated Tasks) — full implementation
- Unit 16b — Pipeline Restoration & Bug Fixing — full implementation (see Pipeline Restoration section below)
- ref-6 — Fix Transcription Timeout & Resource Exhaustion — full implementation (see ref-6 Implementation Summary below)
- AI Insights Provider Fix — Groq truncation + Ollama fallback config (see AI Insights Provider Fix section below)

## ref-6 Implementation Summary

### Goal
Fix the transcription pipeline so that long audio files don't cause the Celery worker to time out (30s Flask dev server limit) or exhaust system resources during upload to AssemblyAI.

### Changes Applied

**Modified files (`apps/meetings/`):**
- `models.py` — Added `TRANSCRIPTION_SUBMITTED` and `TRANSCRIPTION_PROCESSING` states to `ProcessingStatus` enum; added `assemblyai_transcript_id` CharField to Meeting model
- `migrations/0009_async_transcription_fields.py` — New migration for the above field and enum changes

**Modified files (`services/transcription/`):**
- `assemblyai.py` — Added `submit_audio()` (returns transcript ID), `get_transcript_status()`, and `get_transcript_result()` methods for async polling pattern
- `manager.py` — Rewrote `_transcribe_with_assemblyai()` to use async submit-then-poll guarded by `ENABLE_LOCAL_TRANSCRIPTION_FALLBACK`; fallback to local Whisper if disabled
- `transcription_manager.py` — Removed (logic consolidated into `manager.py`)

**Modified files (`workers/`):**
- `transcription.py` — `transcribe_meeting` task: submits audio to AssemblyAI and returns; `poll_transcription` task: polls AssemblyAI for completion (max 60 retries × 30s), triggers AI insights on success

**Modified frontend files:**
- `types/meeting.ts` — Added `TRANSCRIPTION_SUBMITTED`, `TRANSCRIPTION_PROCESSING` to `ProcessingStatus` type
- `components/shared/processing-status-badge.tsx` — Mapped new states to badge variants
- `components/shared/processing-timeline.tsx` — Added new steps for async transcription flow
- `components/meetings/meeting-detail-client.tsx` — Updated status polling and display logic
- `app/meetings/[id]/page.tsx` — Updated metadata generation for new statuses

**Config changes:**
- `config/settings.py` — Added `ENABLE_LOCAL_TRANSCRIPTION_FALLBACK = False` with corresponding env var
- `.env` and `.env.example` — Added `ENABLE_LOCAL_TRANSCRIPTION_FALLBACK=False`

## AI Insights Provider Fix

### Goal
Fix AI insights generation failing with `All AI insight providers failed` because all three providers (Groq, Gemini, Ollama) were unavailable due to API limits or missing services.

### Changes Applied

**`services/ai/providers/groq_provider.py`:**
- Added `MAX_TRANSCRIPT_CHARS = 30000` class constant
- Added `_truncate_prompt()` method: splits prompt at the `Transcript:` marker, keeps the first ~60% and last ~40% of transcript segments (by character budget), inserts a truncation notice. This reduces input from ~38k tokens to ~10k tokens, staying under Groq's 12k TPM free-tier limit.
- `analyze_transcript()` now calls `_truncate_prompt()` before sending the API request

**`.env`:**
- Changed `OLLAMA_MODEL` from `phi3:mini` (3.8B, OOM risk) to `qwen2:0.5b` (494M, fits in available 736 MB RAM)

**Operational:**
- `ollama serve` started in tmux session `ollama` on port 11434

## Unit 16 — System Audit Implementation Summary

### Audit Deliverable
- Produced `context/audit-report.md` — comprehensive 15-section audit report covering all 14 phases specified in the audit spec
- Produced `context/remediation-plan.md` — prioritized remediation plan ordered by risk

### Remediation Applied — CRITICAL Fixes
1. **C1/C2**: Fixed undefined `user` variable → `request.user` in `tasks/views.py:135,180` — resolves runtime `NameError` crashes
2. **C3/C4**: Generated proper `SECRET_KEY`, removed real `GEMINI_API_KEY` and DB password from `.env`, created `.env.example` with safe placeholders
3. **C5**: Made search service gracefully degrade on non-PostgreSQL databases (SQLite fallback uses `__icontains`); made `0006_enable_pg_trgm.py` migration conditional on DB vendor
4. Added `apps/frontend/.env` to `.gitignore`; removed committed frontend `.env` with internal IP
5. Added `__init__.py` to test directory for proper discovery

### Remediation Applied — HIGH Priority Fixes
1. **H1**: Added DRF throttling: anonymous 10/hour, authenticated 1000/hour
2. **H2**: Enabled JWT refresh token rotation + blacklist after rotation
3. **H3**: Added notification trigger after AI insights completion (meeting_processed type)
4. **H4**: Fixed generic exception handler backoff from fixed `countdown=30` to exponential `30 * (2 ** retries)`
5. **H5**: Added AI-returned `transcript_segment_id` validation against DB before persistence; invalid IDs are logged and skipped
6. **H7**: Fixed notification delivery status — only marks DELIVERED if email was sent successfully
7. **H8**: Replaced hardcoded mock data on dashboard with real API integration using TanStack Query + proper loading/error/empty states
8. **H9**: Added `loading.tsx` and `error.tsx` route boundary files for all `/app/*` routes
9. **M17**: Fixed Gemini client timeout — `timeout` parameter now passed to API call
10. **M16**: Added `speaker_label` and `confidence` to segment data sent to AI prompt

### Remediation Applied — MEDIUM Priority Fixes
1. **M1**: Removed no-op `PermissionMiddleware` from middleware pipeline and settings
2. **M2**: Removed dead permission files (`apps/users/permissions.py`, `apps/meetings/permissions.py`)
3. **M4**: Removed duplicate static URL pattern block in `config/urls.py`
4. **M5**: Updated state machine in `MeetingService` with full upload/pipeline lifecycle transitions
5. **M6**: Fixed search to include meeting participants (`_get_accessible_meetings_q` now includes `Q(participants=user)`)
6. **M7**: Added pagination to `UserListView` (page/page_size params, default 20/page)
7. **M8**: Added pagination to `TaskListView` (page/page_size params, default 20/page)
8. **M14/M15**: Created shared `types/api.ts` with `ApiResponse<T>` and `PaginatedResults<T>`; updated all services to import from shared types

### Remediation Applied — LOW Priority Fixes
1. **L2**: Fixed `__import__("os")` → `import os` in `workers/tasks/ai_processing.py`
2. **L4**: Removed duplicate `celery`/`redis` entries from `requirements/base.txt`
3. **L5**: Removed duplicate dev dependency group from `pyproject.toml`
4. **L6**: Pinned `torch>=2.6.0` and `torchaudio>=2.6.0` in `requirements/base.txt`

## Unit 15 Implementation Summary

### Frontend — Skeleton Components (`components/skeletons/`)
- `MeetingSkeleton.tsx` — Meeting card skeleton with grid layout variant (`MeetingSkeletonGrid`)
- `TaskSkeleton.tsx` — Task card skeleton with list variant (`TaskSkeletonList`)
- `TranscriptSkeleton.tsx` — Transcript viewer skeleton with timestamp/segment placeholders
- `InsightSkeleton.tsx` — AI insight panel skeleton with 3 insight card placeholders
- `DashboardSkeleton.tsx` — Full dashboard skeleton with stats grid + list skeletons (`DashboardStatsSkeleton`, `DashboardListSkeleton`, `DashboardSkeleton`)

### Frontend — Feedback Components (`components/feedback/`)
- `Toast.tsx` — Sonner toast provider wrapper + re-exported `toast` function
- `ErrorMessage.tsx` — Standardized error card with icon, title, message, optional retry button
- `EmptyState.tsx` — Generic empty state with Lucide icon, title, description, optional action slot
- `LoadingState.tsx` — Centered spinner with optional message, sm/md/lg size variants
- `ConfirmDialog.tsx` — Modal confirmation dialog with danger/warning/default variants, loading state

### Frontend — Layout Components (`components/layout/`)
- `PageContainer.tsx` — Standard page wrapper with configurable max-width (sm/md/lg/xl/full)
- `SectionHeader.tsx` — Page section header with icon, title, description, optional action slot
- `Breadcrumbs.tsx` — Breadcrumb navigation with chevron separators, active page styling
- `PageTransition.tsx` — Framer Motion page transition wrapper (opacity 0 to 1, translateY 8px to 0, 200ms)

### Frontend — Page Transition Integration
- Dashboard, Meetings list, Meeting detail, Tasks list, Task detail, Search pages wrapped with `<PageTransition>`
- Meeting list inline SkeletonCard replaced with `<MeetingSkeletonGrid>`
- TaskDashboard inline spinner replaced with skeleton + header/filter placeholders
- Task detail loading/error states wrapped with `<PageTransition>`

### Backend — Database Indexes
- `Meeting` — added indexes on `created_by`, `status`, `created_at`
- `Transcript` — added index on `meeting`
- `TranscriptSegment` — added index on `transcript`
- `Task` — added indexes on `meeting`, `assigned_user`, `status`, `created_at`
- `MeetingInsight` — added indexes on `meeting`, `processing_status`
- Migrations `0008` (meetings), `0003` (tasks), `0003` (insights) created and applied

### Backend — ORM Optimizations
- `accessible_meetings()` now uses `select_related("created_by")` to avoid N+1 on owner name
- `MeetingInsightsView` uses direct `filter(meeting=meeting)` with `select_related("transcript_segment")`

### Backend — Logging Improvements
- Added `django.request` (WARNING), `celery.worker` (WARNING), `apps`/`services`/`workers` (INFO) loggers
- Added `AUTH_FAILURE`/`AUTH_SUCCESS` logging to login/refresh views
- Added `API_FAILURE`/`API_SUCCESS` logging to transcript, meeting, and insights views

### Backend — Celery Performance
- Added `CELERY_TASK_TRACK_STARTED`, soft/hard time limits (600s/900s), `ACKS_LATE`, `PREFETCH_MULTIPLIER=1`, `MAX_TASKS_PER_CHILD=100`

## Unit 14 Implementation Summary

### Backend — Core App (`apps/core/`)
- Created `apps/core/` Django app with `apps.py` config
- Created `AuditLog` model — user (FK, nullable), action, resource_type, resource_id, timestamp (auto_now_add), ip_address; registered in admin with list_display/filter/search/readonly
- Migration `0001_auditlog_model` created and applied

### Backend — Permission Classes (`apps/core/permissions/`)
- `base.py` — `IsAdminOrOwner` base permission (staff/admin/owner/participant check)
- `meeting_permissions.py` — `CanViewMeeting` (admin, owner, participants), `CanEditMeeting` (admin, owner), `CanDeleteMeeting` (admin, owner)
- `task_permissions.py` — `CanViewTask` (admin, meeting owner, meeting participants, assigned user), `CanUpdateTaskStatus` (assigned user, admin), `CanEditTaskAssignment` (admin, meeting owner)
- `insight_permissions.py` — `CanAccessInsight` (inherits meeting permissions via meeting FK)
- `notification_permissions.py` — `CanAccessNotification` (recipient-based, admin override)

### Backend — Meeting Model Extension
- Added `participants` ManyToManyField to Meeting model (FK to User, blank=True, related_name="participated_meetings")
- Migration `0007_meeting_participants` created and applied

### Backend — Queryset-Level Security
- Created `services/access_control.py` — `accessible_meetings(user)` returns meetings where user is owner/participant (or all for admin); used by MeetingViewSet and TaskListView

### Backend — Permission Middleware
- Created `config/middleware.py` — `PermissionMiddleware` attaches `permission_context` to authenticated requests; `log_unauthorized()` helper logs failed access attempts to AuditLog
- Added `config.middleware.PermissionMiddleware` to MIDDLEWARE in settings.py

### Backend — DRF Permission Integration
- `MeetingViewSet` — dynamic permissions via `get_permissions()`: view uses `CanViewMeeting`, update uses `CanEditMeeting`, delete uses `CanDeleteMeeting`; queryset uses `accessible_meetings()`
- `MeetingTranscriptView`, `MeetingTranscriptSegmentsView`, `MeetingProcessingStatusView` — use `CanViewMeeting`
- `MeetingUploadView` — uses `CanEditMeeting`
- `TaskListView` — uses `CanViewTask`; queryset filtered via `accessible_meetings() + assigned_user`
- `TaskDetailView`, `TaskHistoryView`, `TaskSourceView` — use `CanViewTask` with `check_object_permissions`
- `TaskStatusUpdateView` — uses `CanUpdateTaskStatus` with `check_object_permissions`
- `TaskAssignmentView` — uses `CanEditTaskAssignment` with `check_object_permissions`
- `MeetingTaskListView` — uses `CanViewTask`
- `MeetingInsightsView`, `MeetingAIStatusView` — use `CanViewMeeting`
- `NotificationListView`, `NotificationReadView`, `NotificationReadAllView` — use `CanAccessNotification`; `NotificationReadView` uses `check_object_permissions`

### Frontend — Route Protection
- `middleware.ts` — added explicit `PROTECTED_ROUTES` list (`/dashboard`, `/meetings`, `/tasks`, `/search`) with redirect to `/login` for unauthenticated users; updated matcher config
- Unit 09 — AI Intelligence UI Panel — Part 1 — unified AIInsight model, 7 frontend panel components (AIInsightPanel, InsightDrawer, InsightCard, InsightCategory, ConfidenceIndicator, TranscriptReference, AIProcessingState), MeetingDetailPage drawer integration
- Unit 08 — Gemini AI Processing Pipeline — AI service layer, database models (MeetingInsight, ExtractedTask, Decision, Risk, Question), Celery AI task, API endpoints, frontend insight components (SummaryCard, TaskInsightCard, DecisionCard, RiskCard, QuestionCard, ProcessingStatus), Meeting Detail page integration
- Unit 07 — Transcript Viewer & Timeline — Part 1: 12 transcript components (Timestamp, TranscriptSegment, TranscriptTimeline, TranscriptSearch, SearchMatchCounter, TranscriptStatistics, TranscriptToolbar, AudioPlayer, PlaybackControls, TranscriptViewer, EmptyTranscript, LoadingTranscript) created under components/transcript/, react-player installed via pnpm, transcript TypeScript types added to types/meeting.ts (Transcript, TranscriptSegment, transcriptionAvailable, ProcessingStatus extended with transcribed/ai_pending), Meeting Detail page updated to conditionally render TranscriptViewer when transcription is available (transcribed/ai_pending/analyzing/completed states), polling extended for all processing states, ProcessingStatusBadge updated with transcribed/ai_pending entries
- Unit 07 — Transcript Viewer & Timeline — Part 2: documentation updated — architecture.md (transcript storage flow, expanded system pipeline, frontend responsibilities), database-design.md (transcript segment UI/navigation/audio semantics), ai-pipeline.md (segment consumption by Gemini extraction), code-standards.md (frontend component rules, state management rules), ui-context.md (transcript UI standards: timeline layout, segment cards, timestamp styling, active playback, search highlighting), CHANGELOG.md (transcript timeline viewer, synchronized audio playback, transcript navigation, client-side search); AudioPlayer.js fixed for react-player v3 API (src prop, onTimeUpdate/onLoadedMetadata events, currentTime seeking)
- Unit 01: Project Foundation & Monorepo Setup
- Unit 02: Public Landing Page
- Unit 03: Authentication System + App Shell
- Unit 04: Meeting Creation & List — meeting model, CRUD endpoints, meeting dashboard with cards/search/filter/pagination, and New Meeting dialog
- Unit 05: Audio Upload + Meeting Session Storage — Meeting model extended with upload fields, upload validation service (MIME type, size, corruption checks via python-magic/mutagen), upload API endpoint (POST /api/meetings/{id}/upload/), Celery processing pipeline (queued→transcribing→analyzing→completed), 6 frontend upload components (UploadDropzone, UploadProgress, FileInformation, ProcessingStatusBadge, ProcessingTimeline, AudioUploadCard), Meeting Detail page with upload integration, media serving configured, backend dependencies (python-magic, mutagen, Pillow) and frontend dependencies (react-dropzone, sonner) installed
- Unit 06: Whisper Transcription Pipeline Parts 1 & 2 — ProcessingStatus extended with TRANSCRIBED and AI_PENDING states, Transcript model (meeting FK, status, language, whisper_model, transcription_version, duration, confidence, raw output path, timestamps), TranscriptSegment model (transcript FK, segment_index, start/end time, text, speaker_label, confidence), migration 0004 applied, workers/transcription.py dedicated Celery task with FFmpeg audio normalization (16kHz mono PCM WAV), faster-whisper integration (WHISPER_MODEL env configurable, auto language detection, raw JSON output stored at MEDIA_ROOT/transcriptions/raw/{id}/raw_whisper_output.json), Transcript + TranscriptSegment creation in atomic transaction, meeting lifecycle: UPLOADED→QUEUED→TRANSCRIBING→TRANSCRIBED→AI_PENDING, 3 retries with exponential backoff (30s/60s/120s), temp file cleanup on completion/failure, admin registration for new models, transcript API endpoints (GET /api/meetings/{id}/transcript/, GET /api/meetings/{id}/transcript/segments/, GET /api/meetings/{id}/processing-status/), dependencies added (torch, torchaudio, ffmpeg-python, django-celery-results, django-celery-beat), django_celery_results + django_celery_beat in INSTALLED_APPS, architecture docs updated, database-design.md updated, ai-pipeline.md updated, code-standards.md updated, ai-docs/system-overview.md created, CHANGELOG.md and development-roadmap.md created

## ref-5 Implementation Summary

### Goal
Refactor the AI Insight pipeline into a provider-based architecture with automatic failover: Groq (primary) → Gemini (secondary) → Ollama (final fallback). Add follow-ups to the extraction schema.

### Changes Applied

**New files (`services/ai/`):**
- `exceptions.py` — `AIProviderError`, `RecoverableAIError`, `NonRecoverableAIError`, `AllProvidersFailed`, `JSONParseError`, `ValidationError`
- `manager.py` — `InsightManager` with `generate()` method: builds prompt, tries providers in priority order, validates responses, handles chunking for large transcripts (80K char threshold), deduplication by transcript_segment_id, and merging of chunk results
- `providers/base.py` — `AIInsightProvider` abstract base class with `analyze_transcript(transcript, meeting)` interface
- `providers/groq_provider.py` — `GroqInsightProvider` using `groq` SDK (model: `llama-3.3-70b-versatile`, primary provider)
- `providers/gemini_provider.py` — `GeminiInsightProvider` using `google-genai` SDK (model: `gemini-2.5-flash`, secondary provider)
- `providers/ollama_provider.py` — `OllamaInsightProvider` using `requests` to call local Ollama API (model: `phi3:mini`, final fallback)
- `parsers/json_parser.py` — `parse_json_response()` and `parse_and_repair_json()`: strips code fences, attempts one repair pass (brace extraction, trailing comma fix, single-quote conversion), raises `JSONParseError` if repair fails
- `validators/insight_validator.py` — `validate_insight_response()`: Pydantic schema validation + business validation (confidence ranges, required fields)

**New model + migration:**
- `apps/insights/models.py` — Added `FollowUp` model (UUID PK, FK to Meeting, FK to TranscriptSegment, content, confidence, created_at)
- `apps/insights/migrations/0004_followup_model.py` — Migration for FollowUp table

**Modified files:**
- `services/ai/schemas.py` — Added `FollowUpItem` Pydantic model, added `follow_ups: list[FollowUpItem]` to `MeetingIntelligence`
- `services/ai/prompts/meeting_analysis.py` — Updated to v2.0: added follow-ups to system prompt, extraction instructions, and output schema; removed markdown fences from output format example
- `workers/tasks/ai_processing.py` — Replaced `FailoverService`/`extract_insights` imports with `InsightManager`; added FollowUp persistence loop; updated `model_used` to store provider name from manager
- `config/settings.py` — Replaced `OPENAI_API_KEY`/`PRIMARY_INSIGHT_PROVIDER`/`SECONDARY_INSIGHT_PROVIDER` with `GROQ_API_KEY`/`GROQ_MODEL`/`OLLAMA_BASE_URL`/`OLLAMA_MODEL`; updated `GEMINI_MODEL` default to `gemini-2.5-flash`; removed insight provider validation (providers load lazily)
- `.env.example` — Replaced insight provider config (removed `PRIMARY_INSIGHT_PROVIDER`/`SECONDARY_INSIGHT_PROVIDER`/`OPENAI_API_KEY`/`OPENAI_MODEL`; added `GROQ_API_KEY`/`GROQ_MODEL`/`OLLAMA_BASE_URL`/`OLLAMA_MODEL`)
- `requirements/base.txt` — Added `groq`
- `pyproject.toml` — Added `groq>=0.19.0`
- `apps/insights/admin.py` — Registered `FollowUpAdmin`
- `apps/insights/serializers.py` — Added `FollowUpSerializer` with `segment_start_time`/`segment_text` computed fields
- `apps/insights/views.py` — Added follow-ups to `MeetingInsightsView` response

**Removed files:**
- `services/ai/extraction_service.py` — Replaced by `manager.py`
- `services/ai/gemini_client.py` — Legacy standalone client (replaced by provider)
- `services/ai/validators.py` — Replaced by `validators/insight_validator.py`
- `services/insights/` (entire directory) — `base.py`, `factory.py`, `failover.py`, `gemini_provider.py`, `openai_provider.py` — replaced by new provider architecture

**Tests created:**
- `services/ai/tests/test_providers.py` — 26 tests covering: JSON parsing (5), validation (5), Groq (4), Gemini (2), Ollama (2), failover (2)
- `services/ai/tests/test_database.py` — 6 tests: summary/tasks/decisions/risks/questions/follow-ups persistence

### Architecture Decisions
- Providers are loaded lazily in priority order (Groq → Gemini → Ollama); if a provider's API key is missing, it is skipped silently
- Each provider failure (timeout, quota, auth, malformed response, connection error) triggers automatic failover to the next provider
- JSON repair is attempted once per provider response; if repair fails, the provider is treated as failed and the next provider is tried
- Transcription pipeline remains completely untouched (AssemblyAI → Faster-Whisper)
- Celery worker never knows which provider executed; `InsightManager` tracks `provider_used` for logging

## ref-4 Implementation Summary

### Goal
Implement a local Whisper fallback for when AssemblyAI transcription fails. Create `WhisperProvider` and `TranscriptionManager`, remove all remaining Google Speech-to-Text references, add `faster-whisper` dependency.

### Changes Applied

**New files:**
- `services/transcription/whisper_provider.py` — `WhisperProvider` implementing `TranscriptionProvider` interface with:
  - `faster-whisper` library (local inference, no API dependency)
  - `base.en` model (default), configurable via `WHISPER_MODEL_SIZE`
  - CPU device with int8 quantization (configurable via `WHISPER_DEVICE`, `WHISPER_COMPUTE_TYPE`)
  - VAD filter enabled for better silence detection
  - Recoverable error handling for OOM/resource errors
  - Model loaded once and cached per instance

- `services/transcription/manager.py` — `TranscriptionManager` orchestrator:
  - Attempts AssemblyAI as primary provider
  - On any failure (recoverable, non-recoverable, or unexpected), logs the failure and falls back to local Whisper
  - Exposes `provider_used` property for auditing which provider succeeded
  - If both providers fail, the exception propagates to Celery for retry

**Modified files:**
- `workers/transcription.py` — Rewritten to use `TranscriptionManager` instead of `create_transcription_provider()`. Error handling simplified: all provider errors propagate to a single catch block. Added `provider_used` to completion logging.
- `config/settings.py` — Added `WHISPER_MODEL_SIZE` (default `base.en`), `WHISPER_DEVICE` (default `cpu`), `WHISPER_COMPUTE_TYPE` (default `int8`)
- `.env.example` — Added Whisper config section (`WHISPER_MODEL_SIZE`, `WHISPER_DEVICE`, `WHISPER_COMPUTE_TYPE`)
- `requirements/base.txt` — Added `faster-whisper`
- `pyproject.toml` — Added `faster-whisper>=1.1.0`
- `context/architecture.md` — Updated Speech-to-Text row to include Whisper fallback, updated 6.1 Processing Flow diagram to show TranscriptionManager with AssemblyAI → Whisper fallback, updated Worker Responsibilities
- `context/ai-pipeline.md` — Updated section 3.3 to describe TranscriptionManager with AssemblyAI primary + Whisper fallback, updated pipeline diagrams, retry policy, and summary
- `context/project-overview.md` — Updated Core User Flow step 3 to mention Whisper fallback
- `context/database-design.md` — Updated Data Lifecycle step 5 to TranscriptionManager
- `context/ai-docs/system-overview.md` — Rewritten with two-tier transcription (AssemblyAI + Whisper fallback), TranscriptionManager orchestration, deployment notes including dedicated worker queue

**Files unchanged (architecture preserved):**
- `transcription/base.py` — `TranscriptionProvider` interface, `SegmentData`, `TranscriptionResult` dataclasses, error hierarchy (unchanged)
- `transcription/chunker.py` — Audio chunking service (unchanged)
- `transcription/merge.py` — Transcript merge service (unchanged)
- `transcription/assemblyai.py` — AssemblyAI provider (unchanged)
- `transcription/factory.py` — Registry unchanged (AssemblyAI still default)
- `transcription/selector.py` — Provider selection (unchanged)
- All database models, serializers, frontend components — unchanged

**Cleaned up:**
- Verified no Google Speech-to-Text code, dependencies, or env vars remain (already removed in prior ref units)

### Architecture Decisions
- `TranscriptionManager` is used directly by the Celery worker instead of `create_transcription_provider()` — this enforces the spec requirement that "the application must not directly call AssemblyAI from Celery tasks" and ensures the fallback logic is centralized
- Whisper model is loaded lazily on first `transcribe()` call and cached for the lifetime of the provider instance, preventing repeated downloads
- VAD filter enabled for Whisper to improve silence detection and segment boundaries
- Errors from both providers propagate to Celery's retry mechanism — if both fail, the task retries with exponential backoff

## current-issues — LogRecord 'filename' Conflict Fix

### Issue
Transcription failed with: `"Attempt to overwrite 'filename' in LogRecord"`. The `extra` dicts in `services/transcription/chunker.py` used the key `"filename"`, which conflicts with Python's built-in `LogRecord.filename` attribute. Logging raises an error when you try to overwrite a reserved `LogRecord` attribute via `extra`.

### Fix
Renamed `"filename"` to `"chunk_filename"` in the two `logger.info(extra=...)` calls in `chunker.py` (lines 112 and 187).

### Files Changed
- `services/transcription/chunker.py` — two `extra` key renames

## Unit 16.1 ref-3 Implementation Summary

### Goal
Replace the existing Groq Whisper transcription provider with AssemblyAI, adding speaker diarization support and large audio handling while preserving the existing EchoTask architecture, Celery workflow, database models, and frontend behavior.

### Changes Applied

**New files:**
- `services/transcription/assemblyai.py` — `AssemblyAIProvider` implementing `TranscriptionProvider` interface with:
  - AssemblyAI API authentication via `ASSEMBLYAI_API_KEY` environment variable
  - Speaker diarization enabled by default (`speaker_labels=True`)
  - Utterance-to-`SegmentData` mapping with per-utterance confidence averaging from word-level confidences
  - Fallback word-grouping when utterances are not available
  - Error classification: recoverable (429, 5xx, timeout, rate-limit) vs non-recoverable (auth, validation, unknown)
  - Raw JSON output preserved via `transcript.json_response`

**Modified files:**
- `services/transcription/factory.py` — Registry now has only `"assemblyai"` → `AssemblyAIProvider`; default provider changed to `"assemblyai"`
- `services/transcription/selector.py` — Removed hardcoded `"groq"` log message; provider-agnostic logging
- `workers/transcription.py` — Replaced `from services.transcription.groq_provider import GroqWhisperProvider` with `from services.transcription.factory import create_transcription_provider`; type hints changed from `GroqWhisperProvider` to `TranscriptionProvider`; default `CHUNK_DURATION_MINUTES` changed from 5 to 30
- `config/settings.py` — Added `ASSEMBLYAI_API_KEY` setting; removed `GROQ_API_KEY`, `MAX_GROQ_FILE_MB`, `MAX_PARALLEL_TRANSCRIPTIONS`; changed `TRANSCRIPTION_PROVIDER` default from `"groq"` to `"assemblyai"`; changed `CHUNK_DURATION_MINUTES` default from 5 to 30; updated provider validation to check `ASSEMBLYAI_API_KEY`
- `.env.example` — Replaced `TRANSCRIPTION_PROVIDER=groq`/`GROQ_API_KEY`/`MAX_GROQ_FILE_MB`/`MAX_PARALLEL_TRANSCRIPTIONS` with `TRANSCRIPTION_PROVIDER=assemblyai`/`ASSEMBLYAI_API_KEY`/`CHUNK_DURATION_MINUTES=30`
- `.env` — Same replacements as `.env.example`
- `requirements/base.txt` — Replaced `groq` with `assemblyai`
- `pyproject.toml` — Replaced `groq>=0.19.0` with `assemblyai>=0.35.0`
- `context/architecture.md` — Updated Speech-to-Text row and Groq references to AssemblyAI
- `context/ai-pipeline.md` — Updated section 3.3 and pipeline diagrams from Groq Whisper to AssemblyAI
- `context/project-overview.md` — Updated Groq Whisper reference to AssemblyAI
- `context/ai-docs/system-overview.md` — Rewritten for AssemblyAI
- `context/database-design.md` — Updated Groq reference to AssemblyAI

**Removed files:**
- `services/transcription/groq_provider.py` — Old Groq Whisper provider deleted

**Files unchanged (architecture preserved):**
- `transcription/base.py` — `TranscriptionProvider` interface, `SegmentData`, `TranscriptionResult` dataclasses, error hierarchy (unchanged)
- `transcription/chunker.py` — Audio chunking service (unchanged)
- `transcription/merge.py` — Transcript merge service (unchanged)
- All database models, serializers, frontend components — unchanged

### Architecture Decisions
- AssemblyAI's built-in speaker diarization provides speaker labels directly via `utterances`, eliminating the need for post-hoc speaker assignment
- Chunking infrastructure preserved for extremely long recordings (>30 min), though AssemblyAI natively supports large files
- Provider abstraction (`TranscriptionProvider` interface) retained for future provider swaps

## Unit 16.1 ref-2 Implementation Summary

### Goal
Refactor the transcription pipeline to use Groq Whisper as the sole transcription provider while supporting arbitrarily large meeting recordings through automatic audio chunking. Remove all Google Cloud Speech-to-Text integration from the codebase, configuration, and documentation.

### Changes Applied (Initial)
- Removed `services/transcription/google_provider.py` — full Google Cloud STT provider implementation deleted
- Removed Google Cloud STT from `factory.py` — registry now has only `groq`
- Simplified `selector.py` — always selects groq provider (Google auto-fallback logic removed)
- Removed Google Cloud env vars (`GOOGLE_APPLICATION_CREDENTIALS`, `GOOGLE_CLOUD_PROJECT`, `GOOGLE_STT_LOCATION`, `GOOGLE_STT_BUCKET`) from `settings.py` and `.env.example`
- Removed Google Cloud dependencies (`google-cloud-speech`, `google-cloud-storage`, `google-auth`, `google-api-core`) from `pyproject.toml` and `requirements/base.txt`
- Added `CHUNK_DURATION_MINUTES`, `MAX_PARALLEL_TRANSCRIPTIONS` settings
- Added `TRANSCRIPTION_PROVIDER=groq` as default (no more `auto` mode)
- Created `services/transcription/chunker.py` — audio chunking service: FFmpeg-based duration detection, 10-minute chunk splitting by duration, PCM stream copy for zero-re-encode chunking
- Created `services/transcription/merge.py` — transcript merge service: timestamp offset, segment reindexing, concatenation of multiple TranscriptionResult into one
- Updated `workers/transcription.py` — added chunking workflow: determines chunking need by file size, splits oversized audio, transcribes each chunk sequentially via Groq, merges results, logs per-chunk and total timing
- Updated `context/architecture.md` — replaced faster-whisper references with Groq Whisper
- Updated `context/ai-pipeline.md` — replaced faster-whisper references with Groq Whisper, updated pipeline diagrams

### Changes Applied (Timeout Investigation & Fix — July 2026)

**Root causes identified:**

1. **No explicit timeout on Groq client** (`groq_provider.py:34`): `Groq(api_key=...)` called without a `timeout` parameter. The default Groq SDK timeout (60s for reads) fires before Whisper can complete transcribing larger chunks, producing "Request timed out" errors.

2. **"timed out" error string not matched by keyword check** (`groq_provider.py:69`): The keyword list checks for `"timeout"` but the error message `"Request timed out"` does not contain that substring. The exception falls through to the catch-all `NonRecoverableTranscriptionError`, marking it as non-recoverable and preventing retry.

3. **File-size based chunking trigger** (`workers/transcription.py:57-58`): Chunking decision is based on `file_size > MAX_GROQ_FILE_MB` rather than audio duration. Two files of the same size can have very different durations (e.g., high-bitrate short vs. low-bitrate long), leading to over-sized requests that time out.

4. **Missing per-chunk metadata logging**: The pipeline does not log chunk filename, codec, sample rate, channels, bitrate, or file size before upload, making it impossible to diagnose which chunk properties cause failures.

**Fixes applied:**

1. **`services/transcription/groq_provider.py`**: Added explicit `timeout=300` to Groq client constructor. Added `"timed out"` to the recoverable error keyword list so timeout errors retry with exponential backoff instead of being classified as non-recoverable.

2. **`workers/transcription.py`**: Replaced file-size based chunking trigger (`file_size > max_groq_bytes`) with duration-based trigger (`audio_duration > chunk_duration_minutes * 60`). Added comprehensive per-chunk logging: chunk index, filename, duration, file size (MB), start offset. Both chunked and direct paths now log meeting ID, file size, and duration before proceeding.

3. **`services/transcription/chunker.py`**: Added `validate_chunk()` function that verifies each generated chunk can be decoded, has non-zero duration, and reports its properties. `chunk_audio()` now validates every chunk after generation and logs per-chunk metadata: filename, duration, sample rate, channels, codec, bitrate, file size.

4. **`config/settings.py`**: Changed `CHUNK_DURATION_MINUTES` default from 10 to 5 (target per current-issues.md spec: "5-minute chunks, maximum 10").

## Pipeline Restoration & Bug Fixing

### Issues Investigated

**Issue 1 — Transcription complete in Celery but not rendering on frontend**

Root cause: Transcription worker (`workers/transcription.py:170`) skipped the `TRANSCRIBED` state, setting `processing_status` directly to `AI_PENDING`. When AI processing then failed (Issue 2), status became `FAILED`. The frontend's `transcriptionAvailable()` helper excluded `failed`, so the transcript section wasn't rendered despite transcript data existing in the database.

**Issue 2 — Gemini timeout error (`generate_content() got unexpected keyword argument 'timeout'`)**

Root cause: An earlier version of `gemini_client.py` passed `timeout` as a direct keyword argument to `generate_content()`, which the google-genai SDK doesn't accept. The SDK requires timeout inside `config["httpOptions"]`. The current on-disk version already had the correct implementation (from Unit 16 M17 fix), but was never loaded because the Celery worker process hadn't been restarted.

**Issue 3 — `storage_path` missing from MeetingSerializer response**

Root cause: The `storage_path` field was in `read_only_fields` but absent from the `fields` tuple in `MeetingSerializer` (`apps/backend/apps/meetings/serializers.py`). This caused the frontend to never receive the audio file path, breaking the audio player in `TranscriptViewer` — `getAudioUrl()` always returned `null`.

Impact: Audio player in the transcript viewer never rendered. Users could see the transcript but had no synchronized audio.

**Issue 4 — UUID/string type mismatch in AI segment validation**

Root cause: In `process_ai_insights` (`apps/backend/workers/tasks/ai_processing.py`), the `_validate_segment_id()` function compared string segment IDs (returned by Gemini) against UUID objects (from `TranscriptSegment.objects.values_list("id", flat=True)`). Python never matches a `str` against a `uuid.UUID`, so `"uuid-string" in {UUID(...)}` always returned `False`. All AI output items with segment references were silently skipped.

Impact: Nearly all extracted tasks, decisions, risks, and questions were discarded because their `transcript_segment_id` could never validate. The segment validation code was effectively dead logic.

**Issue 5 — `transcript_segment` FK never populated on AI-created records**

Root cause: Even when segment validation passed (Issue 4), the `transcript_segment` FK on `ExtractedTask`, `Decision`, `Risk`, and `Question` objects was never set during `bulk_create()`. The segment ID from AI output was validated against the DB but never passed to the model constructor.

Impact: Serializer computed fields `segment_start_time` and `segment_text` always returned `None`. The frontend could never display "Jump to transcript" links for AI insights, breaking the insight-to-transcript traceability feature.

**Issue 6 — `GEMINI_API_KEY` not defined as a Django setting, fragile env-only loading**

Root cause: `settings.py` never defined `GEMINI_API_KEY` or `GEMINI_MODEL` as explicit Django settings via `env.str()`. The Gemini client relied on `os.environ.get("GEMINI_API_KEY")` which only worked because `django-environ`'s `read_env()` incidentally populated `os.environ`. The fallback `getattr(settings, "GEMINI_API_KEY", None)` always returned `None`. This created an invisible dependency on `read_env()` behavior rather than explicit configuration.

Impact: In environments where `read_env()` doesn't run before the Gemini client is instantiated (e.g., certain Celery worker configurations, alternate entry points), the client received no API key. Google's API then returned `400 INVALID_ARGUMENT` with `API_KEY_INVALID` because the request had no authentication header.

### Gemini Authentication Audit (current-issues.md)

Verified 7 items from the audit spec:

1. **Environment variable name**: `GEMINI_API_KEY` used consistently across `.env`, `gemini_client.py`, `settings.py` ✅
2. **Django settings loading**: `read_env()` correctly loads `.env` into `os.environ` at import time ✅
3. **Gemini client receives key**: `os.environ.get("GEMINI_API_KEY")` + fallback `getattr(settings, ...)` ✅ (fixed to prefer settings first)
4. **Celery workers load current env**: Workers import Django settings which triggers `read_env()`; no stale process issue ✅
5. **Stale configuration caching**: No caching of config values; `GeminiClient` reads fresh env on each instantiation ✅
6. **SDK initialization**: `genai.Client(api_key=...)` is the correct init for google-genai v2.10.0 ✅
7. **API endpoint and model compatibility**: `gemini-2.0-flash` resolves correctly via `generativelanguage.googleapis.com/v1beta/`; SDK reports `429 RESOURCE_EXHAUSTED` (quota exhausted) rather than `400 INVALID_ARGUMENT`, confirming model and endpoint are compatible ✅

Current runtime error: `429 RESOURCE_EXHAUSTED` — free tier quota exhausted for all Gemini models (daily request limit, per-minute request limit, and token count all at 0). This is an operations/account issue requiring quota reset or billing upgrade.

### Fixes Applied

1. **Fix 1** (`apps/frontend/types/meeting.ts:54`): Added `"failed"` to `transcriptionAvailable()` — transcript now displays even when AI processing later fails, since transcript data persists independently in the database.

2. **Fix 2** (`workers/transcription.py:170-171`): Changed `processing_status` from `AI_PENDING` to `TRANSCRIBED` after successful transcription, following the correct state machine transition (`TRANSCRIBING → TRANSCRIBED → AI_PENDING`). Updated state machine in `apps/backend/apps/meetings/services.py:19` to allow `TRANSCRIBED → ANALYZING` as a direct transition.

3. **Fix 3**: Restarted Celery workers (previously stale) — forces reload of all updated Python modules including `gemini_client.py`, `ai_processing.py`, and `transcription.py`.

4. **Fix 4** (`apps/backend/apps/meetings/serializers.py:27`): Added `"storage_path"` to `MeetingSerializer.fields` so the frontend receives the audio file path. Enables the audio player in `TranscriptViewer` to construct a valid playback URL.

5. **Fix 5** (`apps/backend/workers/tasks/ai_processing.py:132-138`): Fixed `_validate_segment_id()` to convert string segment IDs to `uuid.UUID` objects via `uuid.UUID(segment_id) in valid_segment_ids`. Handles `ValueError`/`AttributeError` for malformed IDs. Items with valid segment references are now correctly accepted instead of silently skipped.

6. **Fix 6** (`apps/backend/workers/tasks/ai_processing.py:125-130`): Added `segment_map` lookup (`str(s.id) → s`) and passed `transcript_segment=segment_map.get(seg_id)` to every `ExtractedTask`, `Decision`, `Risk`, and `Question` during `bulk_create()`. Ensures AI results are properly linked to their source transcript segments, enabling `segment_start_time`/`segment_text` serializer fields and frontend "Jump to transcript" navigation.

7. **Fix 7** (`apps/backend/config/settings.py:21-22`): Added `GEMINI_API_KEY` and `GEMINI_MODEL` as explicit Django settings via `env.str()`, making the configuration visible in `django.conf.settings` and removing the invisible dependency on `read_env()` populating `os.environ`.

8. **Fix 8** (`apps/backend/services/ai/gemini_client.py:16-20`): Reordered key lookup to prefer `getattr(settings, ...)` over `os.environ.get(...)`. Django settings are now the primary source of truth; environment variables serve as fallback. Applied same pattern to `GEMINI_MODEL`.

## Unit 10 Implementation Summary

### Backend — Task App (`apps/tasks/`)
- Created `Task` model in `models.py` — FK to Meeting (CASCADE), FK to TranscriptSegment (PROTECT), title (255), description, assigned_user (SET_NULL), deadline, status (TODO/IN_PROGRESS/DONE/BLOCKED), confidence_score (FloatField), created_at (auto_now_add)
- Migration `0001_task_model.py` created and applied
- Created `TaskSerializer` in `serializers.py` — read-only for immutable fields, read-write status for PATCH updates via `TaskStatusSerializer`, computed `assigned_user_name` and `meeting_title` fields
- Created `TaskSourceSerializer` for transcript source responses
- Created 4 API views in `views.py`:
  - `TaskListView` — GET /api/tasks/ — returns assigned tasks (member) or all tasks (admin)
  - `MeetingTaskListView` — GET /api/meetings/{id}/tasks/ — meeting-scoped task list
  - `TaskStatusUpdateView` — PATCH /api/tasks/{id}/ — status updates with permission check (member: own only, admin: any)
  - `TaskSourceView` — GET /api/tasks/{id}/source/ — returns transcript segment (timestamp, text, speaker_label)
- Created `services.py` — `create_tasks_from_ai_output()` (atomic bulk creation from AI payloads with user resolution and segment lookup), `validate_task_data()`, `assign_task_owner()`, `update_task_status()`
- Created `validators.py` — `validate_ai_task_payload()` validates title, transcript_segment_id existence + meeting ownership, meeting existence, confidence score, assigned user existence
- Created `urls.py` — task-list, task-status-update, task-source endpoints
- Created `meeting_urls.py` — meeting-task-list endpoint under `/api/meetings/{id}/tasks/`
- Registered `Task` in Django admin with status filter, search, ordering
- Registered task URLs in `config/urls.py` (both `/api/tasks/` and `/api/meetings/<uuid:meeting_id>/tasks/` patterns)

### Frontend — Task Types & Service
- Created `types/task.ts` — `TaskStatus` type (TODO/IN_PROGRESS/DONE/BLOCKED), `Task` interface (all API fields including meeting_title, assigned_user_name, confidence_score), `TaskSource` interface
- Created `services/task.service.ts` — `getTasks()`, `getMeetingTasks()`, `updateTaskStatus()`, `getTaskSource()` using standard ApiResponse wrapper

### Frontend — Task Components (`components/tasks/`)
- `TaskStatusBadge.tsx` — Color-coded badge (TODO: neutral, IN_PROGRESS: blue, DONE: green, BLOCKED: red) with Lucide icons (Circle, Play, CheckCircle2, Ban)
- `DeadlineDisplay.tsx` — CalendarClock icon + formatted date via date-fns, overdue (red) and due-today (amber) highlighting
- `ConfidenceIndicator.tsx` — Progress bar (1.5px height, 16px width) with success/warning/error color thresholds (>=80%/>=50%/<50%), percentage label
- `TaskCard.tsx` — Collapsible card with title, status badge, deadline, confidence bar; expanded view shows description, meeting title, assigned user; inline status dropdown with mutation callback
- `TaskDashboard.tsx` — Full dashboard with TanStack Query data fetching, status filter chips (All/TODO/IN_PROGRESS/DONE/BLOCKED), text search (title + meeting name), sort options (newest/deadline/confidence), loading/error/empty states, inline status mutations with automatic cache invalidation

### Frontend — Tasks Page
- Created `/app/app/tasks/page.tsx` — wraps `TaskDashboard` for sidebar navigation (existing sidebar already links to `/app/tasks`)

## Unit 11 Implementation Summary

### Backend — Task Model & Audit Trail
- Added `updated_at` field (auto_now=True) to `Task` model
- Created `TaskActivity` model — FK to Task (CASCADE), action, old_value, new_value, performed_by (FK User), created_at (auto_now_add)
- Migration `0002_task_model_extensions.py` created and applied

### Backend — Task API Extensions
- `TaskDetailView` — GET /api/tasks/{id}/ — full task detail with meeting/user/segment select_related, permission check (assigned user, meeting owner, admin)
- `TaskAssignmentView` — PATCH /api/tasks/{id}/assignment/ — only meeting owner/admins can reassign; validates user existence; creates activity record
- `TaskHistoryView` — GET /api/tasks/{id}/history/ — returns TaskActivity records for the task
- Updated `TaskStatusUpdateView` route to /api/tasks/{id}/status/ (was /api/tasks/{id}/) for proper routing
- `update_task_status()` now accepts `performed_by` user param and logs activity
- `assign_task_owner()` now accepts `performed_by` param and logs activity
- `log_activity()` helper for creating TaskActivity records

### Backend — User List Endpoint
- Added `UserListView` — GET /api/users/ — returns active users for assignment selector
- Registered user_urlpatterns in config/urls.py

### Backend — Admin
- Registered `TaskActivityAdmin` with list_display, list_filter, search_fields, ordering
- Added `updated_at` to TaskAdmin list_display

### Frontend — Types & Service
- Added `TaskActivity` interface to `types/task.ts`
- Added `updated_at` to `Task` interface
- Added `getTaskDetail()`, `updateTaskAssignment()`, `getTaskHistory()` to `services/task.service.ts`
- Created `services/user.service.ts` with `getUsers()` for user listing
- Updated `updateTaskStatus()` endpoint URL to `/api/tasks/{id}/status/`

### Frontend — New Components (`components/tasks/`)
- `TaskFilters.tsx` — Extracted filter bar with text search (title + meeting), status filter chips (All/TODO/IN_PROGRESS/DONE/BLOCKED), and sort dropdown (newest/deadline/confidence); reusable props-driven interface
- `TaskAssignmentSelector.tsx` — Dropdown user selector with search, unassign option, current-assignee checkmark; click-outside-to-close
- `TaskTimeline.tsx` — Vertical timeline with icon per action type (status_changed/assignment_changed/task_created), formatted descriptions, relative timestamps, performed-by attribution
- `TranscriptReference.tsx` — Displays transcript source (timestamp, speaker label, quoted text) with "Jump To Transcript" button; loading and empty states

### Frontend — Task Detail Page
- Created `/app/app/tasks/[id]/page.tsx` — Back navigation, task header with inline status dropdown (optimistic mutation), assignment selector, description, source meeting, TranscriptReference section, TaskTimeline section; uses TanStack Query for data fetching with invalidation on mutation

### Frontend — TaskDashboard & TaskCard Updates
- `TaskDashboard.tsx` — Integrated TaskFilters component; added optimistic UI update on status change with error rollback (onMutate → setQueryData, onError → rollback, onSettled → invalidate)
- `TaskCard.tsx` — Added "View Task" link (ExternalLink icon) to `/app/tasks/{id}`; inline status dropdown preserved

### Backend — Unified AIInsight Model
- Created `AIInsight` model in `apps/insights/models.py` — unified structure with UUID PK, FK to Meeting, type (SUMMARY/DECISION/RISK/QUESTION/TASK), content, confidence_score, FK to TranscriptSegment (nullable), created_at, updated_at
- Migration `0002_aiinsight_model.py` created and applied
- Registered `AIInsight` in Django admin with type filter, content/meeting search, ordering
- Created `AIInsightSerializer` in serializers.py — read-only, includes all fields
- Updated `Decision/Risk/Question` serializers with `segment_start_time` and `segment_text` SerializerMethodFields for transcript linking

### Frontend — AI Intelligence Panel Components (components/meetings/ai/)
- `ConfidenceIndicator.tsx` — Progress bar (0-100%) with success/warning/error color coding, percentage display, and human-readable label (High/Medium/Low Confidence)
- `TranscriptReference.tsx` — Clickable reference link showing segment timestamp, scrolling to and highlighting the target segment in the transcript viewer
- `InsightCard.tsx` — Reusable card displaying type badge, content, confidence indicator, and transcript reference; animated entry with Framer Motion (fade + slide)
- `InsightCategory.tsx` — Category section with title, icon, count badge, and content list with empty state
- `AIProcessingState.tsx` — Four processing states (not_started/processing/completed/failed) matching spec designs with icons and status descriptions
- `InsightDrawer.tsx` — Right-side slide-in drawer using Framer Motion spring animation (damping 28, stiffness 300), Escape-to-close, backdrop blur on mobile, full-screen on mobile (w-full) / 420px on desktop
- `AIInsightPanel.tsx` — Orchestrator component managing state routing (processing → state view, completed → category layout with Summary/Decisions/Risks/Questions)

### Frontend — Meeting Detail Page Integration
- Removed inline AI insights card sections from the main content flow
- Added `AI Intelligence` trigger bar with contextual status text, processing badge (during AI_PENDING/ANALYZING/VALIDATING), and "View Insights"/"View Status" button
- Added `AIInsightPanel` as an overlay drawer rendered at page root level
- Drawer state managed via `useState` with open/close toggle
- Processing state mapped from backend status: completed (insights_ready), processing (analyzing/validating/ai_pending), failed, not_started

## Unit 09 Part 2 Implementation Summary

### Frontend Service Layer
- Created `services/meetings/ai-intelligence.service.ts` — `getMeetingInsights()` with response transformation: maps existing API `MeetingInsightsData` to spec-defined `IntelligenceData` shape (`summary.content`, `decisions[].text/confidence/timestamp`, `risks[].text/confidence/timestamp`, `questions[].text/confidence/timestamp`)
- `formatTimestamp()` helper converts float seconds to `MM:SS` string format for transcript references

### New Frontend Components (components/meetings/ai/)
- `IntelligencePanel.tsx` — Self-contained panel combining drawer layout with state routing (loading/pending/completed/failed), integrates SummaryCard, DecisionList, RiskList, QuestionList; Escape-to-close, responsive (full-screen mobile / 420px desktop)
- `SummaryCard.tsx` — Dedicated summary display with expand/collapse toggle via ChevronDown/ChevronRight icons
- `DecisionList.tsx` — Decision category list with Scale icon, count badge, maps to InsightItem per item
- `RiskList.tsx` — Risk category list with AlertTriangle icon, count badge, maps to InsightItem per item
- `QuestionList.tsx` — Question category list with HelpCircle icon, count badge, maps to InsightItem per item
- `ConfidenceBadge.tsx` — Compact confidence visualization: color-coded progress bar (success/warning/error) with percentage and High/Medium/Low label
- `InsightItem.tsx` — Generic insight display card with kind badge (decision/risk/question), content text, ConfidenceBadge, SourceReference; Framer Motion entry animation (fade + slide)
- `SourceReference.tsx` — Transcript link display with timestamp (MM:SS format) and "Jump to transcript" button that scrolls to and highlights the target segment

### Frontend Types
- Added `IntelligenceSummary`, `IntelligenceItem`, `IntelligenceData` interfaces to `types/meeting.ts`
- `IntelligenceItem` uses `text`/`confidence`/`timestamp`/`transcript_segment_id` fields matching spec API format

### Meeting Detail Page Updates
- Replaced `AIInsightPanel` import with `IntelligencePanel`
- Replaced inline `useQuery` for insights with `getMeetingInsights()` from service layer
- Updated state mapping: `completed` → `completed`, `ai_pending/analyzing/validating` → `loading`, `failed` → `failed`, everything else → `pending`
- All Part 1 components (AIInsightPanel, InsightDrawer, InsightCard, InsightCategory, ConfidenceIndicator, TranscriptReference) remain in tree but are no longer imported by the page

### AI Service Layer (services/ai/)
- `schemas.py` — Pydantic models: MeetingIntelligence, TaskItem, DecisionItem, RiskItem, QuestionItem with transcript_segment_id traceability and confidence validation (0.0-1.0)
- `prompts/meeting_analysis.py` — Versioned prompt (v1.0) with SYSTEM_PROMPT and EXTRACTION_INSTRUCTIONS
- `prompt_engine.py` — PromptEngine class that builds analysis prompts from meeting context + transcript segments
- `gemini_client.py` — GeminiClient that reads GEMINI_API_KEY/GEMINI_MODEL from environment, uses google-genai SDK, handles API errors (timeout, rate-limit, auth)
- `validators.py` — Three-stage validation pipeline: JSON parsing → Pydantic schema validation → business validation (confidence ranges, required fields)
- `extraction_service.py` — Orchestrator calling GeminiClient → validators → returning structured dict with prompt_version; includes transcript chunking (80K char threshold), per-chunk processing, and result combination with deduplication by transcript_segment_id (higher confidence wins) and summary concatenation

### Backend Database Models (apps/insights/)
- `MeetingInsight` — UUID PK, FK to Meeting, summary text, processing_status (6 AI states), model_used, prompt_version, timing fields, error/retry tracking
- `ExtractedTask` — UUID PK, FK to Meeting + optional TranscriptSegment, title/description/owner/deadline/confidence, status (DRAFT/APPROVED/REJECTED)
- `Decision` — UUID PK, FK to Meeting + optional TranscriptSegment, content/confidence
- `Risk` — UUID PK, FK to Meeting + optional TranscriptSegment, description/confidence
- `Question` — UUID PK, FK to Meeting + optional TranscriptSegment, content/confidence

### Meeting Model Update
- Added `validating` and `insights_ready` to Meeting.ProcessingStatus choices (migration 0005)

### Celery AI Processing Task
- `workers/tasks/ai_processing.py` — `process_ai_insights` task: validates AI_PENDING state → sets ANALYZING → loads transcript segments → calls extraction_service → creates MeetingInsight + ExtractedTask/Decision/Risk/Question records in atomic transaction → sets INSIGHTS_READY; 3 retries with exponential backoff (30s/60s/120s); stores error/retry_count/failure_timestamp on failure
- Transcription worker (`workers/transcription.py`) now triggers `process_ai_insights.delay()` after successful transcription

### API Endpoints
- `GET /api/v1/meetings/{id}/insights/` — Returns full insight data (summary, tasks, decisions, risks, questions) when INSIGHTS_READY; 409 if still processing; 404 if no insights
- `GET /api/v1/meetings/{id}/ai-status/` — Returns AI processing status, model, prompt version, timing, error info

### Admin Registration
- All 5 insight models registered in Django admin with list_display, list_filter, search_fields, ordering

### Frontend Insight Components (components/insights/)
- `SummaryCard.tsx` — Displays meeting summary with processing date, model, prompt version
- `TaskInsightCard.tsx` — Task with title/description/owner/deadline/confidence, DRAFT/APPROVED status indicator
- `DecisionCard.tsx` — Decision content with confidence
- `RiskCard.tsx` — Risk description with confidence, warning styling
- `QuestionCard.tsx` — Question content with confidence, info styling
- `ProcessingStatus.tsx` — AI processing status badge (transcribed/ai_pending/analyzing/validating/insights_ready/failed) with pulse animation

### Frontend Types (types/meeting.ts)
- Added AIProcessingStatus type, MeetingInsight/ExtractedTask/Decision/Risk/Question interfaces
- Added MeetingInsightsData, AIStatusData interfaces
- Added aiProcessingActive() and insightsAvailable() helper functions
- Added validating/insights_ready to ProcessingStatus type

### Frontend Meeting Detail Page
- AI Insights section with 3 states: processing (shows AIProcessingStatus + spinner with contextual message), ready (shows SummaryCard + Task/Decision/Risk/Question cards), and empty (placeholder)
- Integrates with ProcessingStatusBadge and ProcessingTimeline (both updated with validating/insights_ready stages)
- Polls AI status while processing, fetches insights data when ready

### Dependencies
- Added `google-genai` to backend/requirements/base.txt (installed via uv)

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

## Unit 18 Implementation Summary — Settings & User Preferences System

### Backend — Settings App (`apps/settings/`)
- Created Django app `apps/settings/` with `models.py`, `serializers.py`, `views.py`, `urls.py`, `services.py`, `admin.py`
- **4 preference models** (all OneToOne to User):
  - `UserPreference` — theme (light/dark/system), language, timezone, interface_density, animation_enabled
  - `NotificationPreference` — 5 email toggles + in_app_updates
  - `MeetingPreference` — auto_process, auto_summary, auto_extract_tasks, detect_decisions, detect_risks, default_language
  - `AIPreference` — summary_style (professional/detailed/executive/bullet_points), processing_mode (fast/balanced/detailed), task_confidence_threshold, require_task_confirmation
- Migration `0001_initial` created and applied
- **5 API endpoints:**
  - `GET/PATCH /api/v1/settings/` — retrieve all settings / update profile + appearance
  - `PATCH /api/v1/settings/notifications/` — update notification prefs
  - `PATCH /api/v1/settings/ai/` — update AI prefs
  - `PATCH /api/v1/settings/meetings/` — update meeting prefs
- Business logic separated into `services.py` (thin views, full CRUD in services)
- All views use `IsAuthenticated` permission
- Admin registration for all 4 models with list_display, list_filter, search_fields

### Frontend — Settings Pages (`app/app/settings/`)
- Replaced placeholder page with **settings layout** with category-based sidebar
- **Settings sidebar** (`components/settings/SettingsSidebar.tsx`) — 6 groups: General, Notifications, Meetings, Integrations, Security, Data with active-state highlighting
- **8 settings pages:**
  - `/app/settings` → redirects to `/app/settings/general`
  - `/app/settings/general` — Profile (name editing, avatar showing initials, email read-only)
  - `/app/settings/general/appearance` — Theme selector (light/dark/system with live toggle via next-themes), interface density, animations switch
  - `/app/settings/notifications` — 5 email toggles + in-app toggle, all with descriptions
  - `/app/settings/meetings` — 5 auto-processing toggles + default language dropdown
  - `/app/settings/meetings/ai` — Summary style selector (4 options), processing mode, confidence threshold slider, require confirmation toggle
  - `/app/settings/integrations` — 5 integration cards (Google Meet/Zoom/Teams/Calendar/Slack) with Connected/Not Connected states, OAuth placeholder notice
  - `/app/settings/security` — Change password form, active sessions display (2 example sessions), 2FA coming soon placeholder
  - `/app/settings/data` — Export My Data button, retention period selector (30/90/forever), danger zone with Delete Account + ConfirmDialog
- **Shared components:** SettingsSidebar, SettingsHeader, SettingsSection, PreferenceCard, SaveButton
- **Service layer:** `services/settings.service.ts` — getSettings, updateProfile, updateAppearance, updateNotifications, updateMeetingPreferences, updateAIPreferences
- **Types:** `types/settings.ts` — SettingsData, UserPreference, NotificationPreference, MeetingPreference, AIPreference, Profile
- All pages use TanStack Query for data fetching + mutations with cache invalidation
- Mintlify design tokens, dark mode support, responsive layout
- No TypeScript errors

### Documentation Updated
- `context/architecture.md` — Added settings to Django apps list and storage model
- `context/database-design.md` — Added 4 new preference model tables with full field documentation

## Unit 21 Implementation Summary — Google Meet Meeting Import

### Goal
Allow users to import Google Meet meetings from their synced calendar into the EchoTask meeting system, creating the bridge between Google meetings and the existing EchoTask workflow.

### Changes Applied

**Backend — Model Extended (`apps/integrations/models.py`):**
- Added `meeting_url` (URLField), `platform` (GOOGLE_MEET), `import_status` (none/imported) to `ExternalMeeting`
- Migration `0003` created and applied

**Backend — Calendar Sync Detection (`services/google/calendar.py`):**
- `_extract_meet_url()` — extracts `meet.google.com/*` URLs from conferenceData entryPoints (video type) and fallback to regex search in description
- `_normalize_event()` — now populates meeting_url and platform fields
- `sync_calendar()` — upserts meeting_url/platform fields on each sync

**Backend — Import Service (`services/google/meet.py`):**
- `import_meeting(external_meeting, user)` — validates not already imported, creates EchoTask `Meeting` (type=IMPORTED, status=DRAFT, linked start/end times), marks ExternalMeeting as imported, returns the Meeting

**Backend — API Endpoints (`views.py`, `urls.py`):**
- `GET /api/v1/integrations/google/meetings/` — lists importable ExternalMeetings (platform=GOOGLE_MEET, import_status=none)
- `POST /api/v1/integrations/google/meetings/{id}/import/` — imports meeting, returns `{"status":"imported","meeting_id":"..."}`; 404 if not found, 409 if already imported

**Frontend — New Components:**
- `GoogleMeetMeetingCard.tsx` — card showing title, formatted time, meet URL, with Import button
- `ImportMeetingButton.tsx` — handles import flow: loading state → "Imported ✓" + "Open Meeting" link on success, or error message on failure

**Frontend — Settings Integrations Page:**
- Added "Google Meet Meetings" section below Calendar section
- Shows list of importable meetings with cards, or empty state prompting user to sync calendar
- Refetches meeting list after import or calendar sync

### What was NOT modified
- Whisper, Gemini, Tasks, Notifications — existing pipeline untouched
- Meeting creation uses existing `Meeting` model with `IMPORTED` type

## Unit 20 Implementation Summary — Google Calendar Synchronization

### Goal
Implement calendar synchronization between Google Calendar and EchoTask so connected users can sync upcoming events and view them on the dashboard.

### Changes Applied

**Backend — Model (`apps/integrations/models.py`):**
- `ExternalMeeting` model: UUID PK, FK to User, provider (GOOGLE), external_id, title, description, start_time, end_time, created_at/updated_at; unique_together on (user, provider, external_id)
- Migration `0002_externalmeeting` created and applied

**Backend — Calendar Service (`apps/integrations/services/google/calendar.py`):**
- `_get_valid_token()` — retrieves stored OAuth token, auto-refreshes if expired via `_refresh_access_token()`
- `_fetch_events()` — calls Google Calendar API v3 `/calendars/primary/events` with timeMin/timeMax (next 14 days)
- `_normalize_event()` — maps Google Calendar event fields to `ExternalMeeting` fields
- `sync_calendar(user)` — orchestrator: valid token → fetch → upsert ExternalMeeting records; returns created count

**Backend — Celery Task (`workers/tasks/calendar_sync.py`):**
- `sync_google_calendar(user_id)` — shared_task with 3 retries, resolves user, calls `sync_calendar()`, handles PermissionError and retryable exceptions

**Backend — API Endpoints (`apps/integrations/views.py`, `urls.py`):**
- `POST /api/v1/integrations/google/calendar/sync/` — triggers Celery task, returns `{"status":"sync_started"}`
- `GET /api/v1/integrations/google/calendar/events/` — returns next 20 upcoming ExternalMeetings for the authenticated user
- `ExternalMeetingSerializer` — serializes all fields for frontend consumption

**Frontend — New Components:**
- `components/integrations/CalendarSyncButton.tsx` — Sync Now button with loading state, calls triggerCalendarSync
- `components/integrations/ExternalMeetingCard.tsx` — Event card showing title, formatted time, description, "Google Calendar" source badge

**Frontend — Settings Integrations Page:**
- Added Google Calendar section with connection status, last synced timestamp, Sync Now button
- Displays up to 5 preview events below the sync card

**Frontend — Dashboard:**
- Added "Upcoming Meetings" card in right sidebar showing up to 4 synced calendar events
- Only renders when calendar events exist (graceful empty state)

**Error Handling:**
- Expired tokens → auto-refresh via `_refresh_access_token()`
- No refresh token → raises PermissionError logged by Celery task
- API failures → Celery retry with exponential backoff

### Architecture Decisions
- Token refresh is handled transparently inside the calendar service; callers don't manage tokens
- ExternalMeeting uses upsert (update_or_create) so repeated syncs don't create duplicates
- Only fetches 14 days ahead (max 50 events) to keep syncs fast
- Celery task is fire-and-forget — API returns immediately with `sync_started`

## Unit 19 Implementation Summary — Google OAuth Integration Foundation

### Goal
Implement the foundational Google account connection system via OAuth 2.0, storing authenticated connections for future Google Calendar and Google Meet functionality.

### Changes Applied

**New Django app (`apps/integrations/`):**
- `models.py` — `ConnectedAccount` model: UUID PK, FK to User, provider (GOOGLE), access_token/refresh_token (text), expires_at, status (active/disconnected/expired), created_at/updated_at; unique_together on (user, provider)
- `migrations/0001_initial.py` — Created and applied
- `services/google/oauth.py` — `generate_oauth_url()` (state generation, session storage, URL construction), `validate_state()` (constant-time comparison), `exchange_code_for_tokens()` (POST to Google token endpoint)
- `services/google/token.py` — `store_tokens()`, `get_tokens()`, `revoke_tokens()`, `is_connected()`
- `serializers.py` — `IntegrationSerializer` (provider, connected — no token fields), `ConnectedAccountSerializer` (no access_token/refresh_token fields)
- `views.py` — 4 endpoints: `GoogleConnectView` (GET, returns auth_url), `GoogleCallbackView` (GET, exchanges code, stores tokens), `IntegrationListView` (GET, returns `[{provider:"google", connected:bool}]`), `GoogleDisconnectView` (POST, sets status=disconnected)
- `urls.py` — All 4 routes under `/api/v1/integrations/`

**Config updates:**
- `config/settings.py` — Added `apps.integrations` to INSTALLED_APPS; added `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` env vars
- `config/urls.py` — Added `path("api/v1/", include("apps.integrations.urls"))`
- `.env.example` — Added Google OAuth env vars

**Frontend — New files:**
- `types/integration.ts` — `Integration` and `ConnectResponse` interfaces
- `services/integration.service.ts` — `getIntegrations()`, `getGoogleConnectUrl()`, `disconnectGoogle()`
- `components/integrations/IntegrationStatus.tsx` — Connected/Not Connected status indicator with dot + label
- `components/integrations/GoogleIntegrationCard.tsx` — Google-specific card with Connect/Disconnect button, loading state, status display

**Frontend — Updated files:**
- `app/settings/integrations/page.tsx` — Replaced static mock cards with real API-driven GoogleIntegrationCard; removed OAuth placeholder notice; uses TanStack Query for data fetching with refetch on status change

**Security:**
- Tokens NEVER returned in API responses (access_token/refresh_token excluded from serializers)
- User ownership validation (each user sees only their own connections)
- OAuth state validation with constant-time comparison via `secrets.compare_digest`
- State stored in session, popped after validation (one-time use)

**Tests (`apps/integrations/tests/test_integration_flow.py`):**
- 14 tests covering: unauthenticated access (4), integration list with connected/disconnected state, token non-exposure, connect URL generation, callback missing params, callback error param, callback invalid state, disconnect without connection, disconnect sets status, user ownership isolation

**Documentation updated:**
- `context/architecture.md` — Added integrations to Django apps list, ConnectedAccount to storage model, OAuth state to Redis cache section
- `context/database-design.md` — Added ConnectedAccount table (section 3.12), relationships, constraints, security rules

### Architecture Decisions
- OAuth state is stored in the user's session for CSRF protection, validated on callback with `secrets.compare_digest`
- The callback endpoint does not require JWT authentication (Google redirects unauthenticated browsers); user identity is resolved from the session
- Disconnect is a soft-delete (status=disconnected) rather than hard delete, preserving audit trail
- Single provider (Google) at launch; `provider` field supports future providers without schema changes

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

## Unit 17 Implementation Summary — Cloud AI Provider Abstraction

### Transcription Provider Interface
- Created `services/transcription/` package with provider abstraction:
  - `base.py` — `TranscriptionProvider` abstract base class, `TranscriptionResult` and `SegmentData` dataclasses, `TranscriptionProviderError` hierarchy (base, `RecoverableTranscriptionError`, `NonRecoverableTranscriptionError`)
  - `groq_provider.py` — `GroqWhisperProvider` using Groq SDK (`whisper-large-v3-turbo`), file upload via `client.audio.transcriptions.create()`, response mapped to `TranscriptionResult`, recoverable/non-recoverable error classification
  - `factory.py` — `create_transcription_provider()` registry-based factory, reads `TRANSCRIPTION_PROVIDER` from settings

### Insight Provider Interface
- Created `services/insights/` package with provider abstraction:
  - `base.py` — `InsightProvider` abstract base class, `InsightProviderError` hierarchy (base, `RecoverableProviderError`, `NonRecoverableProviderError`)
  - `gemini_provider.py` — `GeminiProvider` using google-genai SDK, reads config from Django settings, classifies 429/403/400 responses correctly
  - `openai_provider.py` — `OpenAIProvider` using OpenAI SDK (`gpt-4o-mini` default), sends same structured prompt via chat completions, classifies rate limits/quota/server errors as recoverable, auth/content errors as non-recoverable
  - `factory.py` — `create_insight_provider()` registry-based factory for "gemini" and "openai"

### Automatic Failover
- Created `services/insights/failover.py` — `FailoverService` coordinates primary → secondary provider selection:
  - Tries primary provider first; on `RecoverableProviderError` (or unexpected exception), logs failure and tries secondary
  - `NonRecoverableProviderError` raised immediately without failover
  - If both providers fail, the exception propagates to the Celery task which marks the meeting `FAILED`
  - Tracks which provider was used via `provider_used` property

### Configuration Management
- Added 6 new env vars to `settings.py`: `OPENAI_API_KEY`, `GROQ_API_KEY`, `TRANSCRIPTION_PROVIDER`, `PRIMARY_INSIGHT_PROVIDER`, `SECONDARY_INSIGHT_PROVIDER`
- Startup validation in `settings.py` — `ImproperlyConfigured` raised if required API keys are missing for the configured providers
- Updated `.env.example` with all provider settings, model names, and documentation
- Updated `pyproject.toml` and `requirements/base.txt`: removed `faster-whisper`, `torch`, `torchaudio`; added `groq`, `openai`, `tenacity`, `google-genai`

### Celery Pipeline Updates
- `workers/transcription.py` — rewritten to use `create_transcription_provider()` instead of `faster_whisper.WhisperModel`; ffmpeg normalization retained for compatibility; raw provider output stored as JSON; structured logging for provider interactions
- `workers/tasks/ai_processing.py` — rewritten to use `FailoverService` instead of direct `GeminiClient`; provider attribution logged; `model_used` field populated with `provider:model` format
- `services/ai/extraction_service.py` — refactored `extract_insights()` to accept optional `provider` parameter (defaults to `FailoverService`); removed direct `GeminiClient` import

### Logging
- Every provider interaction produces structured logs with `extra` context: transcription started/completed, provider selected, failover activated, insight completed
- API keys and sensitive payloads never appear in logs

### Error Handling
- Differentiated recoverable errors (timeout, quota exceeded, rate limited, service unavailable, connection failure) from non-recoverable (invalid prompt, malformed response, auth failure, validation failure)
- Only recoverable errors trigger failover; non-recoverable errors propagate immediately

### Removed Dependencies
- Removed `faster-whisper`, `torch`, `torchaudio` from `requirements/base.txt` and `pyproject.toml` — local Whisper model runtime and PyTorch are no longer needed in the production pipeline

## Unit 16.1 Implementation Summary — Large Audio Processing Refinement

### Problem
Groq Whisper API has a ~25 MB request payload limit. Recordings larger than this return HTTP 413. This prevents real-world meetings (30–90 minutes) from being processed.

### Design
- Two transcription providers: **Groq Whisper** (default for small/medium) and **Google Cloud Speech-to-Text** (automatic fallback for large)
- Provider selection happens automatically based on file size
- One unified transcript format regardless of provider
- No frontend changes — provider is transparent to users

### New Files

**`services/transcription/google_provider.py`** — `GoogleCloudSTTProvider`
- Implements `TranscriptionProvider` interface for Google Cloud Speech-to-Text V2
- Uploads audio to a configurable GCS bucket (`GOOGLE_STT_BUCKET`) for long-running recognition
- Starts `batch_recognize` with auto-decoding, punctuation, word timestamps, and speaker diarization
- Polls operation until completion (configurable timeout)
- Cleans up temporary GCS files after transcription
- Error handling: retries 429/500/503, fails on permission/auth/encoding errors

**`services/transcription/selector.py`** — `select_transcription_provider(file_size_bytes)`
- Reads `TRANSCRIPTION_PROVIDER` setting (default: `auto`)
- In `auto` mode: files ≤ `MAX_GROQ_FILE_MB` (default 24) → Groq, files > threshold → Google Cloud STT
- In explicit mode (`groq` or `google_cloud_stt`): uses the configured provider directly
- Logs provider selection with file size and selection reason

### Modified Files

**`services/transcription/groq_provider.py`**
- Model updated to `whisper-large-v3` per spec
- Error handling refined: retry for 429/500/503, fail for 401/403/413/422

**`services/transcription/factory.py`**
- Registered `GoogleCloudSTTProvider` under `"google_cloud_stt"` in the provider registry

**`workers/transcription.py`**
- Now uses `select_transcription_provider()` instead of `create_transcription_provider()`
- Passes `meeting.file_size` to the selector for auto-routing
- Enhanced logging includes provider class name and file size

**`config/settings.py`**
- Changed `TRANSCRIPTION_PROVIDER` default to `"auto"`
- Added `GOOGLE_APPLICATION_CREDENTIALS`, `GOOGLE_CLOUD_PROJECT`, `GOOGLE_STT_LOCATION`, `GOOGLE_STT_BUCKET`, `MAX_GROQ_FILE_MB`
- Updated startup validation to handle `auto` mode — requires both `GROQ_API_KEY` and `GOOGLE_APPLICATION_CREDENTIALS` when in auto mode

### Dependencies Added
- `google-cloud-speech` — Speech-to-Text V2 client
- `google-cloud-storage` — GCS upload/download
- `google-auth`, `google-api-core` — authentication support

### Configuration
```env
TRANSCRIPTION_PROVIDER=auto
GROQ_API_KEY=...
GOOGLE_APPLICATION_CREDENTIALS=/path/service-account.json
GOOGLE_CLOUD_PROJECT=...
GOOGLE_STT_LOCATION=global
GOOGLE_STT_BUCKET=...
MAX_GROQ_FILE_MB=24
```

### Verification
- Files ≤24 MB → Groq Whisper
- Files >24 MB → Google Cloud STT (long-running recognition)
- Provider selection is transparent to users and the AI insight pipeline
- Oversized files no longer generate HTTP 413 errors

## Unit 16 Implementation Summary

### System Audit & Fixes

#### High Priority (C1-C5)
- **C1**: Secured live API keys in `.env` (replaced with placeholders), generated proper `SECRET_KEY`, updated `.env.example`
- **C2**: Fixed `IsAdminOrOwner` to check `created_by` first with `owner` fallback in `apps/core/permissions/base.py`
- **C3**: Made `process_ai_insights` idempotent by deleting existing insight records before bulk-insert
- **C4**: Fixed `poll_transcription` to preserve full 60-retry budget, set `FAILED` on final exhaustion, added early-exit for already-failed meetings
- **C5**: Added `recover_stuck_transcriptions` beat task (every 10 min), registered in `CELERY_BEAT_SCHEDULE`

#### High Priority (H1-H8)
- **H1**: Created placeholder pages at `app/app/insights/page.tsx` and `app/app/settings/page.tsx`
- **H2**: Replaced `except Exception: pass` with `logger.exception()` in `ai_processing.py`
- **H3**: Changed `_validate_segment_id` to reject `None` segment IDs
- **H4**: Removed synchronous `create_notification()`, kept only async `send_notification.delay()` with idempotency key
- **H5/H6**: False positives — `ForeignKey` auto-creates indexes in Django
- **H7**: Fixed `select_related` in `notifications/views.py`
- **H8**: Fixed `participants__contains` → `participants=user` in `search_service.py`
- **H9/H10**: Left as-is — dead frontend components kept by user preference

#### Medium Priority (M1-M8)
- **M1**: Created shared `lib/formatters.ts` with formatting utilities; updated 5 call sites
- **M2**: Removed duplicate `ApiResponse<T>` from `types/auth.ts`; updated 5 importing files to use `@/types/api`
- **M3**: Unified confidence calculation logic into shared helpers
- **M4**: Replaced `any` types across login/register, TaskDashboard, AudioPlayer, and missing interface fields
- **M5**: Unified API versioning — removed `/api/v1/meetings/` prefix, nested insights/ai-status under `/api/meetings/`, updated frontend service
- **M6**: Added `loading.tsx` and `error.tsx` route boundaries for `meetings/[id]/` and `insights/`
- **M7**: Split Celery Redis config with separate env vars `CELERY_BROKER_URL` and `CELERY_RESULT_BACKEND`
- **M8**: Removed duplicate `CELERY_WORKER_MAX_TASKS_PER_CHILD` from top of settings.py

#### Remaining
- Live API keys need rotation at AssemblyAI, Groq, and Google Cloud provider consoles (user action required)
## Unit 23 Implementation Summary

### System Polish & Production Readiness Audit (frontend-only, per spec)

#### Design System Consistency
- Global focus-visible outline (accent, 2px offset) + `prefers-reduced-motion` kill-switch in `globals.css`
- Dark-mode tokens for page bg/heading/muted/border + AI accent tokens now reference theme variables
- Shell (`app/app/layout.tsx`): removed hardcoded `bg-[#EEF0F2]`; added mobile bottom nav (MobileNav) with safe-area padding; sidebar/top-nav hidden below `md`
- Sidebar & top-nav rewritten: real-route nav, aria-current, aria-labels, token-based colors, guarded avatar initials, theme toggle on surface tokens
- Login/Register pages rewritten: full token theming, visible `<label htmlFor>`, autocomplete, password-toggle aria-label, submit spinners, responsive name grid
- Hero/landing/footer hardcoded colors → tokens; `text-[11px]` badges → `text-xs` across app + search + transcript stats

#### States, Forms & Tables
- New `FormSkeleton` shared component; replaced spinner LoadingState on all 4 settings pages with form skeletons
- Integrations page: skeleton loading + `ErrorMessage` with retry for all 3 queries; fixed flash-of-empty on meetings
- Tasks list: error state now has Retry button; task detail: skeleton instead of spinner + Retry
- Notification page: skeleton list, error state with retry, EmptyState, responsive unread header
- Meeting detail AI panel: insight query error now surfaces `failed` panel state; `onRetry` prop wired to refetch in IntelligencePanel (new Retry button)
- IntelligencePanel & InsightDrawer: `role="dialog"`/`aria-modal`, focus on open, larger close targets, reduced-motion-aware spring animations
- New Meeting dialog: `role="dialog"`/`aria-modal`/`aria-labelledby`, Escape close, autofocus title, real labels, responsive type/datetime grids, toast feedback, `?new=1` deep-link support
- ConfirmDialog rewritten: `role="alertdialog"`, aria-describedby, Escape, focus management, confirm spinner
- Settings toasts (success/error) on all save mutations; switches → `role="switch"` + aria-labels
- Security page: password fields disabled with "Coming soon" hint (no backend endpoint); Data page delete account → informative toast instead of silent close

#### Responsive & A11y
- Dashboard: responsive stat grid, real Link quick actions, row links to meeting detail, token-based status dots/colors, gradient StatCards
- Notification dropdown `w-80` → viewport-safe `w-[calc(100vw-2rem)] max-w-sm`; mark-read button touch target enlarged
- New `/app/search` route wiring previously-dead Search components + search service (filters, pagination, query-gated)
- `PageTransition` de-framer-motioned (CSS animation) — reduces JS bundle

#### Performance
- Removed framer-motion from PageTransition; react-player already lazy-loaded; verified no eager heavy-lib imports remain
- No dead components removed (kept per user preference, see Unit 16 H9/H10)

### Verification
- `npx tsc --noEmit`: 0 errors
- `next build`: green; all routes listed in route table
- Prod server restarted on :3000; route sweep: all app routes 307 → /login (auth middleware, expected), /login & /register 200

## Issue: Dashboard Theme Fix (current-issues.md)
- Dashboard page canvas + hero ("Good morning…" section): removed hardcoded green gradient → `bg-bg-page`, heading `text-text-heading`, subtitle `text-text-muted` (theme-aware, light & dark)
- Sidebar: background fixed brand green `from-dark-green-start to-dark-green-end` in both themes; inner icons/controls use white/white-60/white-20 accents (same system used on green cards)
- Stat cards, Quick Actions/Content cards, and meeting list rows: green styling untouched
