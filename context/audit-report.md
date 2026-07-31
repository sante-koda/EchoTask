# EchoTask — Comprehensive System Audit Report

**Date**: July 27, 2026
**Scope**: Full-stack audit of architecture, frontend, backend, AI pipeline, Celery, database, API, security, performance, UX, code quality, industry standards, and end-to-end functional verification.
**Methodology**: Codebase inspection, spec comparison, static analysis, architectural review against documented standards.

---

## 1. Executive Summary

EchoTask is a **Beta-grade** application with a solid architectural foundation but significant gaps in security posture, code quality, testing, and deployment readiness. Previous audit findings (July 8) were partially remediated — critical `user` variable bugs were fixed, rate limiting and JWT rotation were added, and the dashboard was connected to real API data. However, live API keys remain in `.env`, dead code proliferates, routes are broken, and test coverage is near-zero.

### Overall Scores (0–100)

| Category | Score | Assessment |
|----------|-------|------------|
| **Overall Project** | **65/100** | Core paths functional; security and code quality gaps remain |
| **Production Readiness** | **48/100** | Not deployable as-is; live secrets on disk, no Docker/CI, broken navigation |
| **Architecture** | **72/100** | Good service layer separation; API versioning inconsistent, dead components |
| **Security** | **45/100** | Live API keys exposed, user enumeration, no httpOnly auth cookie, no CSRF_TRUSTED_ORIGINS |
| **Performance** | **68/100** | Good indexing; Python-side search pagination, missing indexes on insight sub-models |
| **Frontend** | **58/100** | Connected to real API now; broken sidebar routes, massive dead component footprint, `any` types |
| **Backend** | **72/100** | Previous `user` bugs fixed; `IsAdminOrOwner` references nonexistent `owner` field, `except: pass` in workers |
| **AI Pipeline** | **74/100** | Well-structured validation, but duplicate insight data on retry, null segment IDs accepted, double notification risk |
| **Maintainability** | **48/100** | 15+ dead components, `formatTimestamp` duplicated 5 ways, duplicate confidence indicators, unused imports |
| **Scalability** | **55/100** | Missing indexes on insight sub-models, Python-side pagination in search, shared Redis DB for broker/cache |

### Final Verdict: **BETA**

**Explanation**: EchoTask's architecture remains well-conceived and the AI pipeline is properly structured with multi-stage validation. Critical runtime bugs from the July 8 audit (undefined `user` variable) have been fixed. However, the application cannot be called production-ready because: live API keys from three AI providers remain in `.env` on disk, the `.env.example` still has a placeholder `SECRET_KEY`, 15+ frontend components are dead code, two sidebar navigation links lead to 404s, `except: pass` silently swallows DB errors in workers, duplicate insight data is created on retry, and test coverage is near-zero. These are fixable issues on a solid foundation, but the current state is Beta.

---

## 2. Critical Issues (Will Break the Application)

| # | Issue | Location | Impact |
|---|-------|----------|--------|
| **C1** | **Live API keys on disk** — `ASSEMBLYAI_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` are live credentials in `.env` | `.env:13,19,23` | Any attacker with disk access has live keys to three AI services. The previous audit flagged this as C3/C4 and reported it fixed, but the `.env` file still contains real credentials. |
| **C2** | **`IsAdminOrOwner` references nonexistent `obj.owner`** — Meeting model uses `created_by`, not `owner` | `apps/core/permissions/base.py:9` | `AttributeError` at runtime when any permission check calls this base class. Admin/owner checks on insights, tasks, and notifications depend on this base. |
| **C3** | **Duplicate insight data on retry** — `process_ai_insights` bulk-creates tasks, decisions, risks, questions, and follow-ups without deletion or deduplication before the final `meeting.save()` | `workers/tasks/ai_processing.py:146-228` | If the task succeeds in creating data but fails before the final status update, a retry creates duplicate entries for all insight types. |
| **C4** | **Meeting stuck in `TRANSCRIPTION_PROCESSING` after polling exhaustion** — `poll_transcription` has max 60 retries (~30 min) but does NOT set meeting to `FAILED` after exhaustion | `workers/transcription.py:119,175,319` | The meeting remains in a transient processing state permanently with no recovery path. |
| **C5** | **Meeting stuck in `TRANSCRIBING` if worker crashes** — `assemblyai_transcript_id` is set after `TRANSCRIBING` status, so a crash leaves the meeting stuck | `workers/transcription.py:67-76` | No recovery mechanism exists; the meeting is permanently stuck in `TRANSCRIBING`. |

---

## 3. High Priority Improvements

| # | Issue | Location | Recommendation |
|---|-------|----------|----------------|
| **H1** | **Broken sidebar navigation** — `/app/insights` and `/app/settings` routes don't exist but are linked | `sidebar.tsx:24,26`, `top-nav.tsx:74` | Either create the pages or remove the sidebar links. Users clicking these get 404s. |
| **H2** | **`except Exception: pass` in worker error handlers** — Silently swallows DB errors during failure recording | `ai_processing.py:297-298,324-325` | Log the error at minimum. `pass` hides real failures and makes debugging impossible. |
| **H3** | **Null segment IDs accepted by AI validation** — AI items with `null` `transcript_segment_id` pass validation | `ai_processing.py:139` | Enforce segment ID presence for all items that should have one. |
| **H4** | **Double notification sending** — Both `create_notification()` (sync) and `send_notification.delay()` (async) are called, risking duplicates | `ai_processing.py:241-263` | The sync path creates a `Notification` record without delivery tracking; the async path handles idempotency. Use only the async path. |
| **H5** | **No indexes on insight sub-models** — `ExtractedTask`, `Decision`, `Risk`, `Question`, `FollowUp`, `AIInsight` all lack indexes on `meeting_id` or any other filter field | `insights/models.py:71-196` | Add indexes on `meeting` FK and commonly filtered fields (`confidence`, `created_at`). |
| **H6** | **No index on `Notification.recipient`** — Most-frequent query pattern (filter by recipient) is unindexed | `notifications/models.py:29-37` | Add `db_index=True` to `recipient` FK. |
| **H7** | **`notifications/views.py`** redundant `select_related("recipient")` — Queries the same user used in the filter | `notifications/views.py:16-18` | Remove the redundant `select_related`. |
| **H8** | **`services/search_service.py`** uses `participants__contains` on UUID field — Incorrect string containment lookups | `search_service.py:84` | Use `participants=user` (M2M lookup) instead of `participants__contains`. |
| **H9** | **15+ dead frontend components** — `AIInsightPanel`, `InsightCategory`, `InsightCard`, `Toast`, `ConfirmDialog`, `PageContainer`, `Breadcrumbs`, `SectionHeader`, `TranscriptSkeleton`, `InsightSkeleton`, entire `insights/` directory (5/6 components), `getMeetingDetail()`, `getMeetingTasks()` | Various | Remove or reintegrate unused components and service functions. |
| **H10** | **`components/insights/` directory** — 5 of 6 components are never imported by any page. Only `ProcessingStatus` (exported as `AIProcessingStatus`) is used | `components/insights/` | Remove dead components. |

---

## 4. Medium Priority Improvements

| # | Issue | Location | Recommendation |
|---|-------|----------|----------------|
| **M1** | **`formatTimestamp` duplicated 5 times** — `Timestamp.tsx`, two `TranscriptReference.tsx` files, `SearchResultCard.tsx`, `ai-intelligence.service.ts` | Various | Create a single shared utility function. |
| **M2** | **`ApiResponse<T>` duplicated** — Same interface defined in `types/api.ts` and `types/auth.ts` | `types/api.ts:1`, `types/auth.ts:30` | Unify into a single shared type. |
| **M3** | **Duplicate component implementations** — `ConfidenceIndicator` exists 3 ways (meetings/ai, tasks, meetings/ai/ConfidenceBadge), `TranscriptReference` exists 2 ways (meetings/ai, tasks) | Various | Unify into single shared components. |
| **M4** | **`any` type usage in 10+ locations** — Catch blocks (login, register), `AudioPlayer` event handlers, `TaskDashboard` optimistic updates | Various | Replace with proper TypeScript types. |
| **M5** | **Inconsistent API versioning** — Only insights use `/api/v1/`; all other endpoints are unversioned | `config/urls.py:17` | Either version all endpoints or standardise on unversioned. |
| **M6** | **No `loading.tsx`/`error.tsx` at sub-route level** — Only `app/app/loading.tsx` and `app/app/error.tsx` exist; sub-routes (dashboard, meetings, tasks, search, notifications) lack route-level boundaries | All `app/app/*/` directories | Add route-level `loading.tsx` and `error.tsx` for streaming Suspense boundaries. |
| **M7** | **`CELERY_BROKER_URL` and `CELERY_RESULT_BACKEND`** both read from same `REDIS_URL` env var | `config/settings.py:154-155` | Use separate env vars for broker and result backend. |
| **M8** | **`CELERY_WORKER_MAX_TASKS_PER_CHILD` defined twice** — Line 8 sets 10, line 165 overrides to 100 | `config/settings.py:8,165` | Remove the duplicate at line 8. |
| **M9** | **Duplicate transcript/segment creation code** — `poll_transcription()` and `_fallback_transcribe()` share ~35 identical lines for Transcript + TranscriptSegment creation | `workers/transcription.py:231-265,393-427` | Extract into a shared helper function. |
| **M10** | **`_get_meeting()` is a private function imported by 2 external apps** — Insights and tasks both import this private helper | `transcript_views.py:69`, `insights/views.py:12`, `tasks/views.py:11` | Move to a shared utility in `apps/core/`. |
| **M11** | **Direct API calls in pages instead of service layer** — `meetings/page.tsx` and `meetings/[id]/page.tsx` use `api.get()` directly | `meetings/page.tsx:362`, `meetings/[id]/page.tsx:51,82` | Use the existing service functions (`getMeetings`, `getMeetingDetail`). |
| **M12** | **`Provider name exposed in UI`** — "AssemblyAI transcribing audio" is visible to users | `ProcessingTimeline.tsx:42` | Use generic descriptions instead of provider names. |
| **M13** | **Naive single-quote JSON repair** — `re.sub(r"(?<!\\)'", '"', ...)` breaks apostrophes in string values | `json_parser.py:49` | Only replace single quotes that are structurally significant, not those inside string values. |

---

## 5. Low Priority Improvements

| # | Issue | Location |
|---|-------|----------|
| **L1** | No `DB CHECK` constraints on `confidence`/`confidence_score` FloatFields (0.0-1.0 range) — application validation only | All insight + task models |
| **L2** | No `unique_together` on Transcript `(meeting, transcription_version)` — `update_or_create` relies on app logic | `meetings/models.py:100-136` |
| **L3** | `_fallback_transcribe()` is a synchronous module-level function (not Celery task) — blocks worker for long audio | `workers/transcription.py:322-464` |
| **L4** | `NotificationReadSerializer` is an empty class — dead code | `notifications/serializers.py:23` |
| **L5** | `parsed` variable in `manager.py:113` is assigned but never used — `raw` is re-parsed in `validate_insight_response()` | `manager.py:113-114` |
| **L6** | `business_validation()` confidence check duplicates Pydantic `Field(ge=0.0, le=1.0)` constraints | `insight_validator.py:19-39` |
| **L7** | `meeting=None` hardcoded in provider call — abstract interface suggests it should receive a Meeting object | `manager.py:99` |
| **L8** | No indexes on `AuditLog` — all queries will be full sequential scans | `core/models.py:21-28` |
| **L9** | No `CSRF_TRUSTED_ORIGINS` configured — JWT-based auth reduces risk but config gap remains | `config/settings.py` |
| **L10** | `CORS_PREFLIGHT_MAX_AGE = 0` — disables preflight caching, increasing latency on every cross-origin request | `config/settings.py:152` |
| **L11** | No `SECURE_PROXY_SSL_HEADER` or `SECURE_HSTS_SECONDS` configured for production | `config/settings.py` |
| **L12** | Database password in plaintext in `DATABASE_URL` in `.env` | `.env:6` |
| **L13** | Footer/header links all point to `#` placeholders — documentation, GitHub, legal links are all stubs | `header.tsx:60`, `footer.tsx` |

---

## 6. Code Smells

| # | Smell | Location |
|---|-------|----------|
| **S1** | **Massive component file**: `meetings/page.tsx` at 540 lines contains `MeetingCard`, `NewMeetingDialog`, and `MeetingsPage` | `apps/frontend/app/app/meetings/page.tsx` |
| **S2** | **Serializers defined in views file**: `TranscriptSerializer` and `TranscriptSegmentSerializer` live alongside views | `apps/meetings/transcript_views.py:29-66` |
| **S3** | **`hooks/` directory empty**: Despite debounce, polling, audio player, and pagination logic scattered across components | `apps/frontend/hooks/` |
| **S4** | **`store/auth.ts` sets non-httpOnly cookie**: `auth_valid=true` is set via `document.cookie` without httpOnly flag; accessible to JS | `store/auth.ts:40,53,64,87` |
| **S5** | **In-memory token storage**: Access token stored in module-level variable (`lib/token.ts`), lost on page refresh, causing auth flash | `lib/token.ts` |
| **S6** | **Two task representations**: `ExtractedTask` (insights app) holds AI-extracted tasks while `Task` (tasks app) holds the final task. No sync mechanism between them | `insights/models.py` vs `tasks/models.py` |
| **S7** | **`AIInsight` model exists but is never written by the pipeline**: Created in migration `0002` but no code populates it | `insights/models.py:169-197` |
| **S8** | **Private `_get_meeting()` used as public API**: Two external apps import a private helper | `transcript_views.py:69` |
| **S9** | **`services/search_service.py` imports Django model classes**: Couples the service layer to Django apps | `search_service.py:4-6` |
| **S10** | **Name conflict**: ``type`` field on `AIInsight` shadows Python built-in | `insights/models.py:177` |

---

## 7. Security Risks

| # | Risk | Severity | Location |
|---|------|----------|----------|
| **R1** | Live `ASSEMBLYAI_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` in `.env` on disk | **Critical** | `.env:13,19,23` |
| **R2** | `.env.example` has placeholder `SECRET_KEY=change-me-to-a-random-secret-key` | **High** | `.env.example:5` |
| **R3** | `IsAdminOrOwner` base permission references `obj.owner` instead of `obj.created_by` — crashes at runtime | **High** | `base.py:9` |
| **R4** | Any authenticated user can enumerate all active users via `UserListView` | **Medium** | `users/views.py:114-136` |
| **R5** | No `CSRF_TRUSTED_ORIGINS` configured — session auth is still enabled | **Medium** | `config/settings.py` |
| **R6** | `auth_valid` cookie not httpOnly — accessible to JavaScript | **Medium** | `store/auth.ts:87` |
| **R7** | Refresh token cookie not `Secure` when `DEBUG=True` — sent over unencrypted HTTP | **Medium** | `users/views.py:22` |
| **R8** | No prompt-injection sanitization — meeting title, description, and transcript text interpolated directly into AI prompts | **Medium** | `prompt_engine.py:17-32` |

---

## 8. Performance Bottlenecks

| # | Bottleneck | Impact | Location |
|---|------------|--------|----------|
| **P1** | **Search service paginates in Python** — all results loaded into memory before slicing; bounded by `*3` limit but still wasteful | Slower under load | `search_service.py:40-47` |
| **P2** | **Missing indexes on insight sub-models** — 6 models (ExtractedTask, Decision, Risk, Question, FollowUp, AIInsight) lack indexes on `meeting` FK | Slow queries with 1000+ insight rows | `insights/models.py` |
| **P3** | **Missing index on `Notification.recipient`** — most-queried field | Slow notification queries | `notifications/models.py:29-37` |
| **P4** | **Broker, results, and cache share same Redis DB `/0`** — queue contention under load | Performance degradation | `config/settings.py:154-155,185-190` |
| **P5** | **`_fallback_transcribe()` blocks the worker** — synchronous whisper for long audio | Worker unavailability | `workers/transcription.py:322-464` |

---

## 9. Architecture Violations

| # | Violation | Location | Principle Violated |
|---|-----------|----------|--------------------|
| **V1** | **Private function used as public API**: `_get_meeting()` in `transcript_views.py` imported by 2 apps | `transcript_views.py:69`, `insights/views.py:12`, `tasks/views.py:11` | "No cross-app coupling on private APIs" |
| **V2** | **Serializers defined in views file**: `TranscriptSerializer` and `TranscriptSegmentSerializer` | `transcript_views.py:29-66` | "Separation of concerns" |
| **V3** | **`services/search_service.py` imports Django models**: Couples service layer to apps | `search_service.py:4-6` | "Services should be app-independent" |
| **V4** | **Duplicate insight data on retry**: `process_ai_insights` bulk-creates without idempotency | `ai_processing.py:146-228` | "Idempotent task processing" |
| **V5** | **No progress update on polling exhaustion**: meeting stays in `TRANSCRIPTION_PROCESSING` | `workers/transcription.py:119,175,319` | "Workers must not leave meetings stuck" |
| **V6** | **All pages are Client Components**: No Server Components on protected routes | All `app/app/*/page.tsx` | "Use Server Components unless interactivity required" |
| **V7** | **`AIInsight` model never populated**: Schema exists, pipeline doesn't write to it | `insights/models.py:169-197` | "No dead database objects" |

---

## 10. Industry Best Practice Deviations

| # | Deviation | EchoTask State | Best Practice |
|---|-----------|---------------|---------------|
| **D1** | API versioning inconsistent | `/api/v1/meetings/` only | All endpoints under same version prefix |
| **D2** | No Docker setup | Manual deployment | Containerized deployment (Docker Compose) |
| **D3** | No CI/CD pipeline | None configured | GitHub Actions / GitLab CI for test+lint+typecheck |
| **D4** | Near-zero test coverage | 3 test files | Minimum 70% coverage, pre-commit checks |
| **D5** | No frontend logging | All errors only in UI toasts | Structured logging (e.g., Sentry, LogRocket) |
| **D6** | No frontend error boundary files | Only `app/app/` level, not sub-routes | Every route segment needs `error.tsx` + `loading.tsx` |
| **D7** | No API documentation customization | Basic drf-spectacular auto-docs exist | Customized, versioned API docs |
| **D8** | In-memory token storage | Lost on page refresh | httpOnly cookie or localStorage with service worker |

---

## 11. Recommended Refactoring

### Priority 1 — Critical Fixes (Before Any Deployment)
1. Rotate all live API keys (`ASSEMBLYAI_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY`) and replace with placeholders in `.env`. Add `.env` to `.gitignore` (already listed but verify)
2. Fix `IsAdminOrOwner.owner` → `created_by` in `apps/core/permissions/base.py:9`
3. Make `process_ai_insights` idempotent: delete-then-bulk-create or upsert insight data
4. Fix `poll_transcription` to mark meeting `FAILED` after retries exhausted
5. Add crash recovery for meetings stuck in `TRANSCRIBING` (beat-scheduled recovery task)

### Priority 2 — Worker & Pipeline Hardening
6. Remove `except Exception: pass` from worker error handlers
7. Enforce non-null `transcript_segment_id` in AI validation for items that require it
8. Remove synchronous `create_notification()` call, use only async `send_notification.delay()`
9. Add DB-level `CHECK` constraints on confidence fields (0.0–1.0)
10. Add `unique_together` on Transcript `(meeting, transcription_version)`

### Priority 3 — Frontend Cleanup
11. Remove 15+ dead components (`AIInsightPanel`, `InsightCategory`, `InsightCard`, `Toast`, `ConfirmDialog`, etc.)
12. Create `/app/insights` and `/app/settings` pages or remove sidebar links
13. Unify duplicated components (`ConfidenceIndicator` x3, `TranscriptReference` x2, `formatTimestamp` x5)
14. Add route-level `loading.tsx` and `error.tsx` for all sub-route directories
15. Replace `any` types with proper TypeScript types (10+ locations)
16. Use service layer instead of direct `api.get()` calls in meeting pages

### Priority 4 — Database & Queries
17. Add indexes on insight sub-models (`meeting_id` on ExtractedTask, Decision, Risk, Question, FollowUp, AIInsight)
18. Add index on `Notification.recipient`
19. Add indexes on `AuditLog` (`timestamp`, `user`, `resource_type`)
20. Fix search service `participants__contains` → `participants=user`

### Priority 5 — Security Hardening
21. Generate secure `SECRET_KEY` and ensure `.env.example` has proper placeholder
22. Configure `CSRF_TRUSTED_ORIGINS`
23. Make `auth_valid` cookie httpOnly or remove it
24. Set `SESSION_COOKIE_SECURE = True` and configure security middleware headers
25. Add prompt-injection sanitization to `prompt_engine.py`

---

## 12. Missing Tests

### Backend (Zero test files for:)
- Meetings app (models, views, services, upload, permissions)
- Tasks app (models, views, services, validators)
- Insights app (models, views, serializers)
- Notifications app (models, views, services, tasks)
- Celery workers (transcription.py, ai_processing.py)
- Search service
- Core permissions (all 6 classes)
- Service layer (transcription/manager, AI/manager, prompt_engine, json_parser, etc.)

### Frontend (Zero test files for:)
- All components
- All pages
- All services
- Auth store
- Types validation

### Recommended Minimum Test Coverage
- **Critical**: Task views (previously had bugs), AI pipeline idempotency, Celery worker failure paths
- **High**: All services, all permission classes, auth endpoints, transcription pipeline
- **Medium**: All serializers, all models, frontend services
- **Low**: UI component rendering

---

## 13. Missing Documentation

| What's Missing | Status |
|----------------|--------|
| API endpoint reference | Basic auto-docs exist (drf-spectacular) |
| Environment setup guide | README exists but minimal |
| Deployment guide | Not present |
| Celery worker management guide | Not present |
| Test running instructions | Not present |
| CI/CD pipeline documentation | Not applicable (none configured) |
| Contribution guidelines | Not present |
| Frontend component documentation | Not present |

---

## 14. Suggested Roadmap

### Phase 1 — Security & Critical Bug Sprint (1–2 days)
- Rotate and secure all API keys in `.env`, replace `.env.example` with safe values
- Fix `IsAdminOrOwner.owner` → `created_by` bug
- Make `process_ai_insights` idempotent
- Fix `poll_transcription` exhaustion → `FAILED` transition
- Add recovery task for stuck meetings

### Phase 2 — Worker Hardening Sprint (1–2 days)
- Remove `except Exception: pass` in workers
- Enforce non-null `transcript_segment_id` validation
- Add DB CHECK constraints on confidence fields
- Add `unique_together` on Transcript

### Phase 3 — Frontend Cleanup Sprint (2–3 days)
- Remove 15+ dead components and unused service functions
- Create or remove `/app/insights` and `/app/settings` routes
- Unify duplicated components and utility functions
- Add route-level `loading.tsx` / `error.tsx`
- Eliminate `any` types

### Phase 4 — Architecture & Database Sprint (2–3 days)
- Add missing indexes (insight sub-models, notifications, audit log)
- Fix search service participants lookup
- Fix API versioning inconsistency
- Move `_get_meeting` to shared utility
- Separate Redis DB for broker, results, and cache

### Phase 5 — Testing Sprint (4–5 days)
- Write tests for all critical paths: auth, tasks, AI pipeline, Celery workers
- Add component rendering tests for key frontend components
- Configure pre-commit hooks to enforce test/lint/typecheck

### Phase 6 — Production Hardening Sprint (3–4 days)
- Add Docker setup for production deployment
- Add CI/CD pipeline (GitHub Actions)
- Configure frontend logging (Sentry)
- Write deployment documentation
- Final security review

---

## 15. Final Verdict

**EchoTask is currently a BETA application.**

### What passes the audit:
- **Architecture pattern**: Clean separation of Django apps, service layer pattern, Celery async processing, proper model design with UUID PKs and indexes
- **AI pipeline validation**: Three-stage JSON → Pydantic → business rule validation is well-designed
- **Upload security**: Content-based MIME validation (python-magic), UUID storage paths, filename sanitization, size limits
- **Authentication flow**: JWT with short-lived access tokens, HTTP-only refresh cookies, proper logout with token blacklisting, rotation enabled
- **Frontend foundations**: Tailwind CSS design system, TanStack Query, Zustand, Framer Motion — good library choices
- **Previous bug fixes**: The `user` variable bugs from the July 8 audit are fixed; rate limiting, JWT rotation, and dashboard API integration were added
- **Backend ORM usage**: No raw SQL, proper `select_related`, `select_for_update`, atomic transactions
- **Backend logging**: Structured logging with separate loggers for different concerns

### What fails the audit:
- **Live API keys still on disk**: Despite previous audit flagging this as Critical, all three AI provider keys remain in `.env` with real credentials
- **`IsAdminOrOwner` base permission crashes**: References `obj.owner` which doesn't exist on Meeting model
- **Duplicate insight data on retry**: AI pipeline creates duplicate entries with no idempotency
- **Meetings stuck in processing**: Two scenarios (`TRANSCRIBING` crash, `TRANSCRIPTION_PROCESSING` exhaustion) have no recovery
- **`except Exception: pass`**: Worker error handlers silently swallow database failures
- **Near-zero test coverage**: Only 3 test files for the entire application
- **15+ dead frontend components**: Massive dead code footprint reducing maintainability
- **Broken sidebar navigation**: Two sidebar links lead to 404 pages
- **Unindexed insight sub-models**: 6 models queried by meeting_id have no indexes
- **No Docker/CI/CD**: No containerization or deployment pipeline

The foundation remains solid and the architecture is well-conceived. The application needs a focused sprint on security hardening, idempotency fixes, dead code removal, and testing before it can be considered production-ready.
