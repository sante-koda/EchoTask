Here is your **`code-standards.md`** for EchoTask, structured exactly in your required order and aligned with your architecture (Next.js 15 + Django + Celery + Whisper + Gemini).

---

````markdown id="cs-echo"
# Code Standards — EchoTask

These standards define how code must be written, structured, and maintained across the entire EchoTask system to ensure consistency, scalability, and maintainability.

---

# General

- Code must be written for clarity first, optimization second.
- Every feature must be traceable to a requirement in the SRS or architecture.
- No business logic duplication across frontend and backend.
- All AI outputs must be validated before persistence.
- No direct database access from outside Django backend or Celery workers.
- Files must remain modular and single-responsibility.

---

# TypeScript

- Strict mode must be enabled (`strict: true`).
- No use of `any` unless explicitly justified.
- Prefer interfaces over types for object shapes.
- All API responses must have typed response models.
- Use utility types (`Partial`, `Pick`, `Omit`) where appropriate.
- Avoid deep nesting; flatten types when possible.

---

# Next.js Standards

- Use **Next.js 14 App Router only**.
- All UI must be built using Server Components unless interactivity is required.
- Client components must be explicitly marked with `"use client"`.
- API calls must be isolated in `/lib/api` or service hooks.
- No direct fetch calls inside UI components.
- Page components must remain thin and delegate logic to hooks/services.
- Route structure must mirror domain logic (not UI structure).

---

# Django Standards

- Follow Django “fat models, thin views” principle.
- Views must only handle request/response logic.
- Business logic must live in services inside each app.
- Each app must be self-contained and domain-specific.
- Use Django REST Framework for all APIs.
- Serializers must validate all external input.
- No raw SQL unless explicitly justified and documented.

---

# API Routes

- RESTful design only.
- Use plural nouns for resources (`/meetings/`, `/tasks/`).
- No verbs in routes (`/createTask` ❌ → `/tasks/` ✔).
- All endpoints must return consistent response format:

```json id="apires"
{
  "success": true,
  "data": {},
  "error": null
}
````

* Pagination must be implemented for list endpoints.
* Version APIs (`/api/v1/`) from the start.

---

# AI and Processing Standards

* All AI interactions must go through a service layer (never directly from views or frontend).
* Gemini outputs must always be structured JSON.
* Whisper transcription must be stored before AI processing begins.
* AI outputs must include:

  * confidence score
  * source transcript references
* No AI output is persisted without validation.
* AI must never directly write to the database.

## AI Service Rules

* AI models are accessed through service layers.
* Workers do not contain model configuration.
* Environment variables control AI settings.
* AI output requires validation before persistence.

---

# Background Job Standards

* Celery must be used for all long-running tasks.
* Tasks must be idempotent (safe to retry).
* Each task must have a unique job ID.
* Failures must be retried with exponential backoff.
* No blocking operations inside API views.
* Workers must only interact with Django ORM or service layer.

---

# Database Standards

* PostgreSQL must be used for all persistent structured data.
* All tables must include:

  * `created_at`
  * `updated_at`
* Foreign keys must enforce referential integrity.
* No orphan records allowed.
* Soft deletes preferred over hard deletes for critical entities.
* Index frequently queried fields (meetings, tasks, user_id).

---

# Storage Standards

* All files must be stored in filesystem (production: university server).
* Database must only store file paths, never raw files.
* File uploads must be validated (size, type, format).
* Audio files must be immutable after upload.
* Directory structure must be consistent across environments.

## Storage Rules

* Raw AI outputs must be preserved when useful (e.g., raw Whisper JSON for debugging/model comparison).
* Temporary processing files must be deleted after processing.
* Storage access must use backend services.

---

# Authentication and Authorization Standards

* JWT must be used for authentication.
* Access tokens must be short-lived.
* Refresh tokens must be stored securely (HTTP-only cookies).
* Passwords must use Django’s built-in hashing system.
* Role-based access control:

  * Admin
  * Member
* Every resource must enforce ownership checks.

---

# Styling Standards

* Use Tailwind CSS in Next.js frontend.
* No inline CSS allowed.
* Reusable UI components must be placed in `/components`.
* Design must follow consistent spacing scale.
* Dark mode support must be implemented from the start.
* UI must remain responsive across mobile, tablet, desktop.

---

# Error Handling Standards

* All backend errors must follow a unified structure:

```json id="errfmt"
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

* No raw stack traces returned to frontend.
* Frontend must handle all API errors gracefully.
* Celery task failures must be logged and retried.

---

# File Organization

## Frontend

```
/app
/components
/hooks
/lib
/services
/styles
/types
```

---

## Backend

```
/backend
  /apps
    /users
    /meetings
    /tasks
    /insights
    /notifications
  /services
  /workers
  /utils
  /config
```

---

# Naming Conventions

* Use `camelCase` for variables and functions (frontend).
* Use `snake_case` for Python (backend).
* Database tables use plural snake_case.
* Files must match component or module names.
* API endpoints use lowercase plural nouns.

---

# Logging Standards

* Use structured logging (JSON format preferred).
* Log levels:

  * INFO → normal operations
  * WARNING → recoverable issues
  * ERROR → system failures
* All AI and Celery jobs must be logged.
* No sensitive data (passwords, tokens) in logs.

---

# Testing Standards

* Unit tests required for all service logic.
* API endpoints must have integration tests.
* AI pipeline must be tested with sample transcripts.
* Celery tasks must be tested independently.
* Frontend must include component-level tests where critical.
* Minimum coverage target: 70% (recommended 80%+).

---

# Frontend Component Rules

- Transcript UI components remain modular
- Audio state must not be duplicated
- API communication occurs through existing data hooks
- Components must remain reusable

---

# State Management Rules

- Playback state belongs to transcript container
- Child components receive state through props
- Avoid duplicated synchronization logic

---

# Architectural Principles

* Meeting is the single source of truth.
* All intelligence is derived, never manually authored.
* Frontend is presentation-only.
* Backend owns all business logic.
* AI is a transformation layer, not a decision maker.
* Async processing is mandatory for heavy operations.
* Every action must be traceable back to a meeting.

```

---


