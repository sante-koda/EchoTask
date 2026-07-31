# System Audit
Read `context/AGENTS.md` before starting

You are acting as a Senior Software Architect, Principal Backend Engineer, Senior Frontend Engineer, DevOps Engineer, AI Engineer, QA Engineer, and Security Reviewer.

Your task is NOT to add new features.

Your task is to perform a comprehensive audit of the entire EchoTask codebase.

EchoTask is a production-oriented AI meeting intelligence platform built with:

- Next.js 15
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Django
- Django REST Framework
- PostgreSQL
- Celery
- Redis
- OpenAI Whisper
- Google Gemini API

The application automatically converts meeting audio into structured intelligence including:

- transcripts
- summaries
- tasks
- decisions
- risks
- questions
- follow-ups

The expected pipeline is:

Audio Upload
→ Django API
→ File Storage
→ Celery
→ Whisper
→ Transcript Storage
→ Gemini
→ Structured JSON
→ Validation
→ Database
→ Notifications
→ Frontend Updates

Your job is to audit EVERY layer of the application.

Do NOT assume anything is correct.

Verify it.

--------------------------------------------------
PHASE 1 — Architecture Audit
--------------------------------------------------

Verify that the implementation matches the intended architecture.

Check:

- project structure
- separation of concerns
- service layer
- API layer
- worker layer
- frontend organization
- shared utilities
- dependency boundaries

Ensure business logic does not exist inside:

- React pages
- API views
- serializers

Business logic should exist in services where appropriate.

Identify architectural violations.

--------------------------------------------------
PHASE 2 — Frontend Audit
--------------------------------------------------

Review the entire Next.js application.

Check:

Routing

Layouts

Authentication flow

Protected routes

Loading states

Skeletons

Error handling

Forms

Validation

Accessibility

Responsive design

Component reuse

Code duplication

State management

API integration

React best practices

TypeScript usage

Performance

Ensure:

No unnecessary rerenders

No duplicated components

No dead pages

No unused code

No inconsistent UI

No broken navigation

No hydration problems

No client/server misuse

Review every page.

--------------------------------------------------
PHASE 3 — Backend Audit
--------------------------------------------------

Review Django completely.

Check:

Models

Views

Serializers

Permissions

Authentication

JWT

Middleware

Services

Signals

Celery tasks

Database queries

Transactions

Validation

Error handling

Logging

API responses

Pagination

Filtering

Search

Ensure:

Thin views

Clean serializers

Proper ORM usage

No N+1 queries

Indexes where appropriate

Proper model relationships

Consistent API responses

--------------------------------------------------
PHASE 4 — AI Pipeline Audit
--------------------------------------------------

Audit the complete AI workflow.

Verify:

Audio upload

Whisper execution

Transcript creation

Timestamp generation

Transcript persistence

Gemini execution

Prompt construction

JSON schema validation

Task extraction

Decision extraction

Risk extraction

Question extraction

Summary generation

Database persistence

Failure recovery

Retry behaviour

Ensure:

AI outputs cannot bypass validation.

Invalid JSON must never reach the database.

Every task must link to:

Meeting

Transcript segment

Timestamp

Confidence

Verify confidence scores are handled consistently.

--------------------------------------------------
PHASE 5 — Celery Audit
--------------------------------------------------

Review background processing.

Check:

Queue configuration

Redis usage

Retry logic

Timeouts

Failure handling

Long-running jobs

Idempotency

Progress updates

Ensure workers never leave meetings stuck in processing.

--------------------------------------------------
PHASE 6 — Database Audit
--------------------------------------------------

Review PostgreSQL usage.

Check:

Normalization

Indexes

Foreign keys

Constraints

Cascade behaviour

Unique constraints

Query efficiency

Migration quality

Data integrity

Ensure:

Every task belongs to a meeting.

Every transcript belongs to a meeting.

Every AI insight belongs to a meeting.

No orphan records can exist.

--------------------------------------------------
PHASE 7 — API Audit
--------------------------------------------------

Test every endpoint.

Verify:

Authentication

Authorization

Validation

HTTP status codes

Error responses

Edge cases

Malformed requests

Large payloads

Missing data

Permission failures

Ensure REST best practices.

--------------------------------------------------
PHASE 8 — Security Audit
--------------------------------------------------

Review security.

Check:

JWT

Authentication

Authorization

Password handling

Secrets

Environment variables

CSRF

CORS

SQL Injection

XSS

Rate limiting

File upload validation

Media access

Permission bypass

ID enumeration

Sensitive logging

Ensure OWASP best practices.

--------------------------------------------------
PHASE 9 — Performance Audit
--------------------------------------------------

Review:

Frontend performance

Backend performance

Database

Redis

Celery

Large meetings

Large transcripts

Large task lists

Large searches

Look for:

slow queries

duplicate API calls

large React renders

blocking operations

memory leaks

unused packages

unnecessary dependencies

--------------------------------------------------
PHASE 10 — UX Audit
--------------------------------------------------

Review every workflow.

Upload meeting

Processing

Transcript

AI insights

Tasks

Search

Notifications

Authentication

Ensure every user action has:

Loading state

Success state

Error state

Empty state

Recovery path

--------------------------------------------------
PHASE 11 — Code Quality Audit
--------------------------------------------------

Review the entire codebase.

Look for:

Dead code

Unused imports

Duplicate logic

Large functions

Large components

Magic numbers

Hardcoded values

Poor naming

Inconsistent formatting

Type safety

Missing comments

Poor folder organization

Suggest refactors.

--------------------------------------------------
PHASE 12 — Industry Standards
--------------------------------------------------

Compare EchoTask against modern production standards.

Use best practices from:

Google

Microsoft

Stripe

GitHub

Vercel

Django

React

Next.js

REST API standards

AI application architecture

Identify anything that would not be acceptable in a production SaaS application.

--------------------------------------------------
PHASE 13 — End-to-End Functional Verification
--------------------------------------------------

Mentally execute the complete workflow.

Create account

Login

Create meeting

Upload audio

Whisper transcription

Gemini analysis

Save transcript

Generate tasks

Generate decisions

Generate risks

Generate questions

Open transcript

View AI panel

View tasks

Edit task

Search meetings

Search tasks

Notifications

Logout

Verify every step.

--------------------------------------------------
PHASE 14 — Produce Final Report
--------------------------------------------------

Do NOT modify code immediately.

Instead produce a report containing:

1. Executive Summary

Overall project score (0–100)

Production readiness score

Architecture score

Security score

Performance score

Frontend score

Backend score

AI pipeline score

Maintainability score

Scalability score

2. Critical Issues

Anything that can break the application.

3. High Priority Improvements

4. Medium Priority Improvements

5. Low Priority Improvements

6. Code Smells

7. Security Risks

8. Performance Bottlenecks

9. Architecture Violations

10. Industry Best Practice Deviations

11. Recommended Refactoring

12. Missing Tests

13. Missing Documentation

14. Suggested Roadmap

15. Final Verdict

State clearly whether EchoTask is:

- Prototype
- MVP
- Beta
- Production Ready

Explain why.

IMPORTANT:

Do not make assumptions.

Inspect the actual implementation.

Support every finding with evidence from the codebase.

Do not invent issues.

If something is implemented correctly, explicitly state that it passes the audit.

The goal is to produce an honest, evidence-based engineering audit of the entire EchoTask system.