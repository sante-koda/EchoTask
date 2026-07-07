# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Unit 04: Meeting Management

## Current Goal

- Implement meeting CRUD, meeting dashboard with cards/search/filter/pagination, and the New Meeting dialog.

## Completed

- Unit 01: Project Foundation & Monorepo Setup
- Unit 02: Public Landing Page
- Unit 03: Authentication System + App Shell
- Unit 04: Meeting Creation & List — meeting model, CRUD endpoints, meeting dashboard with cards/search/filter/pagination, and New Meeting dialog

## In Progress

- None yet.

## Next Up

- Unit 05: Meeting Recording & Audio Upload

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