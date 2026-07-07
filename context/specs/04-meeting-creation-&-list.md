# Unit 04 — Meeting Creation + Meeting List Specification

Read `context/AGENTS.md` before starting
---

# Goal

Implement the foundation of EchoTask's meeting management system by allowing authenticated users to create, edit, view, search, and manage meetings. This unit establishes the meeting lifecycle, meeting metadata, and meeting dashboard that all future recording, transcription, AI processing, and task generation features will build upon.

---

# Design

## Meeting Philosophy

EchoTask is a **meeting-first** platform.

Everything in the system originates from a meeting.

Future features—including recording, transcription, AI analysis, task generation, notifications, and search—must all begin with an existing meeting.

No recording, transcript, task, or AI insight may exist independently of a meeting.

---

## Meeting Lifecycle

Every meeting follows the same lifecycle.

```text
Draft
↓
Scheduled
↓
Recording
↓
Processing
↓
Completed
↓
Archived
```

### Status Definitions

| Status     | Description                                  |
| ---------- | -------------------------------------------- |
| Draft      | Meeting created but not scheduled or started |
| Scheduled  | Meeting planned for a future date/time       |
| Recording  | Live recording is currently active           |
| Processing | Audio is being transcribed and analyzed      |
| Completed  | AI processing has finished successfully      |
| Archived   | Meeting is closed and read-only              |

Only valid status transitions are permitted.

---

## Meeting Types

EchoTask supports three meeting types.

| Type      | Description                            |
| --------- | -------------------------------------- |
| Instant   | Created for immediate meetings         |
| Scheduled | Planned for a future date/time         |
| Imported  | Recording uploaded from another source |

Meeting type influences future workflows but does not change ownership rules.

---

## Ownership Model

Initially:

* Every meeting has exactly one creator.
* The creator becomes the meeting owner.
* Meetings are private.
* Only the owner may view or modify the meeting.
* Participant invitations are introduced in a later unit.

---

## Dashboard Design

The meeting dashboard must follow the approved EchoTask design system and reuse the visual language established in the Unit 2 mockups.

The page must not use a traditional table layout.

Instead, it uses responsive meeting cards.

```text
+------------------------------------------------------+
| Header                                               |
| Meetings                             New Meeting     |
+------------------------------------------------------+

Search Bar

Filter Chips

-------------------------------------------------------

Meeting Cards

-------------------------------------------------------

Meeting Card

Title
Status Badge
Meeting Type
Created Date
Owner
Quick Actions
Open Button
```

---

## Meeting Card

Each card displays:

* Meeting title
* Description (truncated)
* Meeting type badge
* Status badge
* Created date
* Scheduled date (if available)
* Owner
* Open Meeting button

Future units will extend these cards with:

* Participant count (once invitations exist)

* Recording state
* Processing progress
* AI summary preview
* Task count
* Notifications

---

## Search and Filtering

This unit introduces basic meeting discovery.

### Search

Supported:

* Meeting title

Not supported:

* Transcript search
* Semantic search
* AI search

---

### Sorting

Default:

Newest created meetings first.

---

### Pagination

Server-side pagination.

Default:

20 meetings per page.

---

# Implementation

---

## 1. Backend — Meeting App

Create a dedicated Django app:

```text
apps/meetings
```

The app owns:

* Meeting model
* Meeting serializers
* Meeting services
* Meeting permissions
* Meeting API endpoints

Business logic must remain inside the meetings app.

---

## 2. Database Model

Create the Meeting model.

Fields:

| Field           | Type                |
| --------------- | ------------------- |
| id              | UUID                |
| title           | String              |
| description     | Text                |
| meeting_type    | Enum                |
| status          | Enum                |
| created_by      | ForeignKey(User)    |
| scheduled_start | DateTime (nullable) |
| scheduled_end   | DateTime (nullable) |
| actual_start    | DateTime (nullable) |
| actual_end      | DateTime (nullable) |
| timezone        | String              |
| created_at      | DateTime            |
| updated_at      | DateTime            |

Audio-related fields are intentionally excluded from this unit.

---

## 3. Meeting Validation Rules

Meeting titles:

* Required
* Minimum 3 characters
* Maximum 200 characters

Description:

* Optional
* Maximum 5000 characters

Meeting type:

Allowed values:

* Instant
* Scheduled
* Imported

Status:

Allowed values:

* Draft
* Scheduled
* Recording
* Processing
* Completed
* Archived

Status transitions must follow the approved lifecycle.

---

## 4. API Endpoints

Create REST endpoints.

```text
GET    /api/meetings

POST   /api/meetings

GET    /api/meetings/{id}

PATCH  /api/meetings/{id}

DELETE /api/meetings/{id}
```

All endpoints require authentication.

---

## 5. Permissions

Meeting creator owns the meeting.

Rules:

* Only authenticated users may access endpoints.
* Users only see their own meetings.
* Users cannot access meetings owned by others.
* Only owners may edit meetings.
* Only owners may delete meetings.
* Admins may view and list any meeting but may not edit or delete meetings owned by others.

---

## 6. Pagination

Implement server-side pagination.

Default:

```text
20 meetings/page
```

Support:

* next page
* previous page
* total count

---

## 7. Search

Support:

```text
title
```

Case-insensitive matching.

Search executes in PostgreSQL.

---

## 8. Sorting

Default sorting:

```text
created_at DESC
```

Newest meetings appear first.

---

## 9. Frontend Pages

Implement:

```text
app/

meetings/

page.tsx
```

This becomes the primary meeting dashboard.

---

## 10. New Meeting Dialog

Implement a modal rather than a separate page.

Fields:

* Title
* Description
* Meeting Type
* Scheduled Start
* Scheduled End
* Timezone

Buttons:

* Cancel
* Create Meeting

Validation must occur before submission.

Validation rules depend on meeting type:

* **Instant / Imported**: Scheduled Start and Scheduled End are optional.
* **Scheduled**: Scheduled Start and Scheduled End are required.

---

## 11. Meeting Dashboard

Reuse the Unit 2 dashboard design language.

Implement:

### Header

Contains:

* Page title
* Meeting count
* New Meeting button

---

### Search Bar

Supports:

* Title search

Live filtering may be implemented if performance remains acceptable.

---

### Filter Chips

Include:

* All
* Draft
* Scheduled
* Recording
* Processing
* Completed
* Archived

Only one filter may be active at a time.

---

### Meeting Cards

Each card displays:

* Meeting title
* Description preview
* Meeting type
* Status badge
* Created date
* Scheduled date (if applicable)
* Owner
* Open button

Cards must remain visually consistent with the mockup library.

Participant count will be added once invitations exist.

---

## 12. Empty States

Two distinct empty states:

### No meetings exist

Display:

* Illustration
* Empty-state message
* "Create your first meeting" button

Shown only when the user has created zero meetings.

### No results (search/filter returned nothing)

Display:

* Illustration (optional)
* "No meetings match your search" message
* No CTA button

Shown when meetings exist but the current search/filter yields no matches. Do not show the "Create your first meeting" CTA here.

Both states should match the overall EchoTask branding.

---

## 13. Loading State

Use skeleton components.

Never display layout shifts.

Cards should preserve dimensions during loading.

---

## 14. Error State

If loading fails:

Display:

* Friendly message
* Retry button

Do not expose backend errors.

---

## 15. Navigation

Sidebar updates:

* Dashboard
* Meetings (active)
* Tasks
* Insights
* Notifications
* Settings

Meetings become the first fully functional authenticated feature.

---

## 16. Security Rules

* All endpoints require JWT authentication.
* Meeting ownership must be enforced.
* IDs must use UUIDs.
* Meeting deletion requires ownership.
* Input validation must occur before persistence.
* Database writes must use Django ORM only.

---

## 17. Future Integration Points

This unit intentionally prepares for later units.

Future additions include:

* Live recording
* Audio uploads
* Participant invitations
* Transcript generation
* AI processing
* Meeting summaries
* Action items
* Decisions
* Risks
* Questions
* Deadlines
* Notifications

These features must extend the existing Meeting model rather than replacing it.

---

# Dependencies

## Backend

Install:

* Django REST Framework (already installed)
* django-filter

---

## Frontend

Install:

* TanStack Query (@tanstack/react-query)
* Axios (already installed)
* React Hook Form (already installed)
* Zod (already installed)
* date-fns

---

# Verification Checklist

## Backend

* [ ] Meetings app created.
* [ ] Meeting model migrated successfully.
* [ ] CRUD endpoints implemented.
* [ ] Validation rules enforced.
* [ ] Authentication required.
* [ ] Ownership permissions enforced.
* [ ] UUID primary keys used.
* [ ] Pagination implemented.
* [ ] Title search implemented.
* [ ] Sorting implemented.

---

## Frontend

* [ ] Meetings page created.
* [ ] Meeting dashboard implemented.
* [ ] Meeting cards implemented.
* [ ] New Meeting modal implemented.
* [ ] Search bar functional.
* [ ] Filter chips functional.
* [ ] Pagination functional.
* [ ] Loading skeletons implemented.
* [ ] Empty state implemented.
* [ ] Error state implemented.

---

## UI Verification

* [ ] Dashboard follows the approved EchoTask design system.
* [ ] Meeting cards match the established mockup library.
* [ ] Colors use semantic design tokens.
* [ ] Typography follows the UI context.
* [ ] Icons use the approved icon library.
* [ ] Spacing matches the global layout system.
* [ ] Animations are subtle and consistent.
* [ ] Dark mode renders correctly.
* [ ] Light mode renders correctly.
* [ ] Responsive layouts work on desktop, tablet, and mobile.

---

## Security

* [ ] Users only access their own meetings.
* [ ] JWT protection enforced.
* [ ] Unauthorized access returns correct HTTP status codes.
* [ ] Invalid meeting IDs handled safely.
* [ ] Validation prevents malformed data.

---

# Completion Criteria

Unit 04 is complete when:

* Authenticated users can create, edit, view, and delete meetings.
* The meeting lifecycle is implemented and enforced.
* Meeting cards display all required metadata.
* Search, filtering, sorting, and pagination function correctly.
* Meetings remain private and creator-owned.
* The Meeting dashboard matches the approved EchoTask mockups and design system.
* The project is ready for **Unit 05 — Meeting Recording & Audio Upload**, where meetings transition from metadata management into media capture and processing.
