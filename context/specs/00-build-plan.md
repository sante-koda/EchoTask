# 🧱 EchoTask Build Units (Revised Final Order)

---

## Unit 1 — Monorepo Setup + Project Foundation

### What it builds

* Full monorepo structure for EchoTask
* Next.js 15 frontend setup
* Django backend setup (DRF ready)
* Celery + Redis configuration scaffold
* PostgreSQL connection setup
* Base environment configuration (.env structure)
* Global code standards enforcement
* Initial folder architecture for both frontend and backend

### Folder structure introduced

```
/echotask
  /frontend (Next.js 15)
  /backend (Django + DRF)
  /workers (Celery tasks)
  /services (AI + integrations)
  /shared (types, contracts)
  /infra (configs, scripts)
```

### Visible result

* Project runs locally
* Frontend loads basic page
* Backend API responds (`/health` endpoint)

### Dependencies

* None

---

## Unit 2 — Public Landing Page (Marketing + Product Identity)

### What it builds

* Full landing page UI (Next.js 15)
* EchoTask branding system (from UI context)
* Hero section (meeting → AI → execution message)
* Feature sections (meetings, AI, tasks, insights)
* Call-to-action (login / start demo flow)
* Responsive design + animations (subtle, premium feel)
* Dark/light mode support

### Visible result

* Fully designed public website that looks like a real SaaS product

### Dependencies

* Unit 1 (frontend setup + layout system foundation)

---

## Unit 3 — Authentication System + App Shell

### What it builds

* Django authentication (JWT)
* Login / register API
* Protected routes in Next.js
* App layout shell (sidebar + main workspace)
* Role system (admin/member)

### Visible result

* User can log in and enter the EchoTask dashboard shell

### Dependencies

* Unit 1 (backend + frontend base)

---

## Unit 4 — Meeting Creation + Meeting List

### What it builds

* Meeting model (Django)
* Create meeting API
* Meeting list API
* Meeting dashboard UI
* Basic participant tracking (creator only initially)

### Visible result

* User can create and view meetings

### Dependencies

* Unit 3 (auth required)

---

## Unit 5 — Audio Upload + Meeting Session Storage

### What it builds

* File upload endpoint (audio)
* Server filesystem storage
* Meeting session linking logic
* Upload UI in meeting page

### Visible result

* Audio file attached to a meeting

### Dependencies

* Unit 4 (meeting system exists)

---

## Unit 6 — Whisper Transcription Pipeline (Celery)

### What it builds

* Celery worker setup
* Whisper integration
* Transcript segmentation model
* Async transcription pipeline
* Transcript storage system

### Visible result

* Uploaded audio becomes structured transcript

### Dependencies

* Unit 5 (audio upload system)

---

## Unit 7 — Transcript Viewer + Timeline UI

### What it builds

* Transcript UI
* Timestamp navigation
* Timeline view component
* Sync between audio segments and UI

### Visible result

* User can read and navigate full transcript

### Dependencies

* Unit 6 (transcripts exist)

---

## Unit 8 — Gemini AI Processing Pipeline

### What it builds

* AI service layer (Gemini integration)
* Prompt engine for extraction
* Celery AI processing stage
* Structured JSON output system

### Visible result

* Meeting generates AI summary + structured insights

### Dependencies

* Unit 6 (transcript exists)

---

## Unit 9 — AI Intelligence UI Panel

### What it builds

* AI context panel (right drawer)
* Display:

  * summary
  * risks
  * decisions
  * questions
* Confidence visualization

### Visible result

* AI insights appear next to transcript

### Dependencies

* Unit 8 (AI output exists)
* Unit 2 (UI system foundation)

---

## Unit 10 — Task System (AI-Generated Tasks)

### What it builds

* Task model (meeting-linked)
* AI → task extraction logic
* Task API
* Task dashboard UI

### Visible result

* Tasks automatically generated from meetings

### Dependencies

* Unit 8 (AI output)
* Unit 4 (meetings exist)

---

## Unit 11 — Task Management System

### What it builds

* Task status updates
* Task detail page
* Assignment editing
* Transcript-linked navigation

### Visible result

* Users fully manage tasks lifecycle

### Dependencies

* Unit 10 (tasks exist)

---

## Unit 12 — Notifications System

### What it builds

* Celery notification worker
* Email + in-app notifications
* Event triggers:

  * task assigned
  * deadline reminders
  * meeting processed

### Visible result

* Users receive system notifications

### Dependencies

* Unit 10 (tasks exist)

---

## Unit 13 — Search & History System

### What it builds

* Full-text search (PostgreSQL)
* Meeting filtering system
* Task search across meetings
* Search UI page

### Visible result

* Users can search all meetings and tasks

### Dependencies

* Unit 4, Unit 10

---

## Unit 14 — Permissions & Access Control Hardening

### What it builds

* Role enforcement (admin/member)
* Meeting access rules
* Task ownership rules
* Backend permission middleware

### Visible result

* Secure system with proper access control

### Dependencies

* Unit 3 (auth system)

---

## Unit 15 — System Polish & UX Refinement

### What it builds

* UI animations (minimal, premium)
* Skeleton loaders
* Error states
* Performance tuning
* Layout consistency fixes

### Visible result

* Production-ready polished system

### Dependencies

* All previous units

---

