# Unit 17 — Google Calendar Integration

## 1. Goal

Implement a reliable Google Calendar integration for EchoTask that allows an authenticated EchoTask user to connect an authorized Google Calendar account and bring relevant Google Calendar meetings into the EchoTask meeting workflow.

The integration should support the minimum useful lifecycle:

```text
Google Account / Calendar Authorization
            ↓
     Calendar Connection
            ↓
   Select/identify calendars
            ↓
      Initial Sync
            ↓
   EchoTask Calendar Data
            ↓
 Create/associate EchoTask Meetings
            ↓
 Incremental Synchronization
            ↓
 Keep meeting schedule current
```

The first implementation step is a **Current Implementation Audit**. The agent must inspect the existing repository and determine whether Google Calendar functionality is:

- NOT IMPLEMENTED
- PARTIALLY IMPLEMENTED
- FULLY IMPLEMENTED
- IMPLEMENTED BUT INCOMPLETE/INCORRECT

The implementation must build on what actually exists. Do not recreate Google integration code that is already present and working.

Google Calendar's official API supports calendar/event listing and incremental synchronization using `nextSyncToken`/`syncToken`; the implementation should use that model where synchronization is required rather than repeatedly performing expensive full scans. Google documents that an initial full sync should persist the returned sync token and later incremental syncs should apply the stored token; an invalid/expired token can require a new full sync after a `410` response. citeturn356950search2

---

# 2. Current Implementation Audit

## 2.1 Purpose

Before changing code, inspect the current EchoTask repository and determine exactly what Google Calendar functionality already exists.

Do not assume that the presence of a Google-related environment variable, Celery task, or UI button means the feature is actually implemented end-to-end.

The repository is the source of truth.

---

## 2.2 Search the Entire Repository

Search for Google/Calendar-related implementation including:

```text
Google
Calendar
calendar
OAuth
oauth
accounts.google.com
googleapis
GoogleCalendar
calendar_sync
sync_google_calendar
access_token
refresh_token
client_id
client_secret
redirect_uri
calendar.events
calendar.readonly
calendarlist
syncToken
nextSyncToken
watch
```

Inspect both frontend and backend.

Also inspect `.env.example`, configuration files, requirements, `pyproject.toml`, `uv.lock`, frontend dependencies, and documentation.

Never expose actual secret values from `.env` files.

---

## 2.3 Audit Existing Authentication

Inspect the existing EchoTask authentication system and determine whether Google authorization already exists or is partially implemented.

Check:

- Django auth
- JWT
- social login/account linking
- OAuth callback routes
- Google identity handling
- token storage
- refresh token handling
- frontend connect/disconnect controls
- user identity associations

This unit concerns **Google Calendar integration**, not a wholesale replacement of EchoTask authentication.

If Google account connection is missing and is a prerequisite, document the dependency rather than silently implementing unrelated Google authentication behavior in this unit.

---

## 2.4 Audit Existing Google Calendar Code

Inspect for existing:

- Google Calendar service/client
- integration module
- OAuth scopes
- API endpoints
- serializers
- database models
- Celery tasks
- periodic synchronization
- frontend settings UI
- calendar event UI
- meeting import logic
- sync state management

Specifically investigate any existing task such as:

```text
workers.tasks.calendar_sync.sync_google_calendar
```

or the exact task name found in the repository.

Determine whether it is functional, a placeholder, partially implemented, or unused.

---

## 2.5 Audit Existing Data Model

Determine whether EchoTask already has models/fields for:

- connected Google account
- Google account identifier
- OAuth token metadata
- Google calendar identifier
- calendar display name
- selected/synced calendar
- Google event identifier
- event iCal UID
- sync token
- last synchronized timestamp
- event-to-meeting relationship
- source/provider

Do not create duplicate models or fields if equivalent structures already exist.

---

## 2.6 Audit Existing Celery/Redis Infrastructure

Inspect the current asynchronous architecture.

Determine whether the existing project already supports:

- calendar sync Celery task
- scheduled synchronization via Celery Beat
- retry behavior
- token refresh during background tasks
- synchronization failure state
- per-user isolation
- per-calendar synchronization state

Reuse the existing Celery infrastructure rather than creating a separate scheduler.

---

## 2.7 Audit Existing Frontend

Inspect existing pages/components for:

- Settings
- Integrations
- Calendar
- Meetings
- Dashboard
- connect/disconnect controls
- calendar event lists
- imported meetings
- sync status
- errors

Determine whether the UI already has any Google Calendar integration and whether it is connected to real backend behavior.

---

## 2.8 Audit Current Upload/Meeting Architecture

Understand how imported calendar events should fit into the existing meeting domain.

Inspect:

- Meeting model
- meeting creation endpoint
- meeting status/state
- scheduled meeting fields
- participant fields
- meeting link fields
- meeting source/provider fields, if any
- meeting ownership/access rules

Do not create a separate "calendar meeting" concept if the existing Meeting model can represent a scheduled/imported meeting.

---

## 2.9 Audit Existing Notifications and Tasks

Inspect whether the system already uses meeting notifications and task reminders.

Determine whether imported calendar meetings should automatically participate in existing meeting workflows or merely appear as scheduled meetings until the user starts/records/processes them.

Do not silently trigger recording or transcription merely because an event was imported.

---

## 2.10 Audit Documentation

Review:

- `architecture.md`
- `database-design.md`
- `api-specification.md`
- `processing-pipeline.md`
- `testing-specification.md`
- `code-standards.md`
- project overview/feature documentation

Identify documentation that already claims Google Calendar support.

Compare claims against actual implementation.

---

## 2.11 Audit Current Implementation Status

At the end of the audit, provide an explicit classification:

```text
NOT IMPLEMENTED
PARTIALLY IMPLEMENTED
FULLY IMPLEMENTED
IMPLEMENTED BUT INCOMPLETE/INCORRECT
```

Support the classification with evidence.

For example:

```text
Status: PARTIALLY IMPLEMENTED

Evidence:
- OAuth route exists.
- Calendar sync Celery task exists.
- No token persistence exists.
- Frontend has no connect action.
- No event-to-Meeting mapping exists.
```

Do not classify from filenames alone.

---

# 3. Scope

## 3.1 In Scope

Subject to the Current Implementation Audit, this unit may include:

- Google Calendar authorization dependency/integration boundary
- selecting the Google Calendar(s) to synchronize
- initial calendar synchronization
- calendar event retrieval
- event-to-EchoTask Meeting mapping
- event update synchronization
- event deletion/cancellation synchronization
- incremental synchronization
- persisted sync state/token
- background synchronization through existing Celery infrastructure
- synchronization failure handling
- token expiry/refresh handling where the existing account connection supports it
- frontend calendar integration UI
- calendar sync status
- disconnect behavior
- documentation and testing

---

## 3.2 Out of Scope

Do not implement in this unit:

- replacement of EchoTask's existing authentication system
- full Google account identity replacement
- Google Meet API integration beyond consuming an event's meeting link where available
- Gmail integration
- Google Drive integration
- Google Contacts integration
- automatic browser recording
- automatic transcription
- automatic AI analysis merely because a calendar event exists
- Zoom/Teams calendar integrations
- replacement of existing meeting creation workflows
- unrelated notification redesign

If Google OAuth/account linking is required but does not currently exist, document it as an explicit dependency or prerequisite for this unit rather than silently expanding scope.

---

# 4. Design

## 4.1 Product Behavior

The intended user experience is:

```text
Settings / Integrations
        ↓
Connect Google Calendar
        ↓
Google authorization
        ↓
Choose calendar(s)
        ↓
Initial sync
        ↓
EchoTask scheduled meetings
        ↓
Background incremental sync
```

Imported events should become useful EchoTask meeting records without requiring the user to recreate the meeting manually.

---

## 4.2 Calendar Selection

Determine whether the product should initially synchronize:

- primary calendar only
- one selected calendar
- multiple selected calendars

Prefer the smallest permission and product scope that satisfies the project requirements.

Google exposes separate OAuth scopes for viewing calendar events and for managing them; read-only access is available through the Calendar event read-only scope, while broader event editing requires broader permissions. citeturn356950search0

For the initial integration, prefer **read-only calendar access** unless the Current Implementation Audit or product requirements prove that EchoTask needs to create/update events in Google Calendar.

Do not request write access merely for future functionality.

---

# 5. OAuth / Authorization Boundary

If Google authorization is already implemented, reuse it.

If it is not implemented, identify the exact dependency on the separate Google Account Authentication & Sync feature instead of duplicating the authorization system.

The Calendar integration must receive an authorized Google account context and use appropriately scoped credentials.

Never store access tokens in plaintext frontend state or local storage unless the existing security architecture explicitly requires and protects them.

OAuth credentials must remain server-side where the existing architecture permits.

---

# 6. Google Calendar Service Boundary

Create or reuse a dedicated Google Calendar service layer.

Business/application code should not directly contain raw Google API request logic throughout views or React components.

Conceptual boundary:

```text
Meeting / Integration Logic
          ↓
Google Calendar Service
          ↓
Google Calendar API
```

The service should encapsulate:

- client initialization
- credential handling
- calendar listing
- event listing
- event retrieval where required
- incremental synchronization
- API error normalization
- pagination

---

# 7. Initial Synchronization

The first synchronization for a calendar should establish a local representation of the relevant calendar events.

Conceptually:

```text
Connect Calendar
      ↓
Initial Events.list
      ↓
Page through results
      ↓
Map events
      ↓
Create/update EchoTask records
      ↓
Persist nextSyncToken
```

Google documents that event collections can require pagination and that the `nextPageToken` should be followed until the final page, where the `nextSyncToken` is available. citeturn356950search3turn356950search2

The implementation must not assume that one API response contains every event.

---

# 8. Incremental Synchronization

After the initial sync, use Google Calendar's incremental synchronization mechanism where appropriate.

Persist the `nextSyncToken` and use it in subsequent syncs.

Conceptually:

```text
Stored sync token
      ↓
Events.list(syncToken=...)
      ↓
Changed/created/deleted events
      ↓
Apply local changes
      ↓
Store new nextSyncToken
```

Google's synchronization guidance states that deleted entries are included in incremental results so the local store can remove or update them appropriately. citeturn356950search2

Do not repeatedly perform full calendar scans as the normal sync strategy.

---

# 9. Handling Expired/Invalid Sync Tokens

If Google returns a `410` for an invalid/expired sync token, handle it explicitly.

The expected conceptual behavior is:

```text
Incremental sync
      ↓
410 / invalid token
      ↓
Discard invalid sync state
      ↓
Perform new full sync
      ↓
Persist new sync token
```

Google documents this recovery pattern for invalid synchronization tokens. citeturn356950search2

Do not leave the calendar permanently stuck in a failed synchronization state.

---

# 10. Pagination

Every initial/full event retrieval must handle pagination.

For each page:

```text
nextPageToken exists?
       ↓ yes
request next page
       ↓
continue
```

Only consider the full synchronization complete when the final page has been processed and the relevant `nextSyncToken` has been persisted. citeturn356950search3turn356950search2

---

# 11. Event-to-Meeting Mapping

Determine how Google Calendar events map to EchoTask Meeting records.

At minimum, inspect the event fields that can represent:

- Google event ID
- iCal UID
- summary/title
- description
- start time
- end time
- time zone
- attendees
- organizer
- location
- meeting/conferencing link
- status
- recurrence
- event type

Do not assume every Google event should become a full active EchoTask meeting.

Define clear rules for which events are imported.

The mapping should be deterministic and idempotent.

Repeated syncs must not create duplicate EchoTask meetings for the same Google event.

Google Calendar exposes event types and not every event behaves identically; the implementation should account for the event type rather than assuming every resource is a generic event. citeturn356950search1

---

# 12. Event Identity and Idempotency

The integration must have a stable way to identify the relationship between:

```text
Google Calendar Event
        ↕
EchoTask Meeting
```

Prefer existing model fields if appropriate.

If new persistent fields are required, document exactly why.

The design must prevent:

- duplicate meetings
- duplicate imports
- accidental recreation during each sync
- ambiguous event ownership

---

# 13. Updates and Deletions

Define what happens when a Google event changes.

Examples:

```text
Google event title changes
        ↓
EchoTask scheduled meeting updates
```

```text
Google event time changes
        ↓
EchoTask scheduled meeting updates
```

```text
Google event is cancelled/deleted
        ↓
EchoTask reflects the cancellation according to product rules
```

Do not automatically delete an EchoTask meeting if that could destroy user-created meeting data.

Where necessary, distinguish between:

- imported/synchronized fields
- EchoTask-owned fields
- user-edited fields

The synchronization rules must protect EchoTask data from destructive overwrites.

---

# 14. Recurring Events

Inspect the current product requirements and determine how recurring Google Calendar events should behave.

Do not assume that a recurring event should be stored as one generic record.

Where event instances are required for scheduled meetings, use the Calendar API's supported event listing/expansion behavior as appropriate.

The implementation must avoid generating duplicate EchoTask meetings for recurring instances.

Do not attempt to redesign Google Calendar's recurrence model inside EchoTask.

---

# 15. Scheduled Synchronization

Use the existing Celery infrastructure if it already supports scheduled tasks.

A conceptual flow is:

```text
Celery Beat
    ↓
Calendar Sync Task
    ↓
Google Calendar Service
    ↓
Incremental Sync
    ↓
Supabase Database
```

The synchronization interval should be determined from the current architecture and product needs rather than arbitrarily creating a high-frequency polling loop.

Do not create a second background task framework.

---

# 16. Manual Synchronization

Where appropriate, provide a user-visible action such as:

```text
[ Sync Now ]
```

This should trigger the same underlying synchronization service/task rather than implementing a second synchronization path.

The UI should show:

- syncing
- success
- last synced time
- failure

Avoid implying success before the backend synchronization actually completes.

---

# 17. Disconnect / Revoke Behavior

Define what happens when the user disconnects Google Calendar.

At minimum, determine:

- Google authorization/token handling
- sync job cancellation if necessary
- whether sync state is retained or deleted
- what happens to previously imported meetings
- whether imported meetings remain in EchoTask
- how the UI reflects the disconnected state

Do not destroy existing EchoTask meeting records simply because the Google connection is removed unless the product requirements explicitly require it.

---

# 18. Security and Privacy

Calendar data can contain sensitive meeting information.

The implementation must:

- enforce EchoTask user ownership
- never expose one user's calendar events to another user
- protect OAuth credentials
- avoid sending unnecessary calendar content to the frontend
- minimize requested Google permissions
- validate authorization server-side
- avoid exposing access/refresh tokens in API responses
- log identifiers/errors safely without leaking credentials or private event content unnecessarily

Use the least privilege necessary. Google provides read-only event access separately from broader event editing permissions. citeturn356950search0

---

# 19. Frontend Requirements

Implement or reuse a suitable integration UI, likely under Settings/Integrations or the existing calendar area.

The UI should communicate:

### Not connected

```text
Google Calendar
Connect your calendar
[ Connect Google Calendar ]
```

### Connected

```text
Google Calendar
Connected

Calendar: Primary Calendar
Last synced: 2 minutes ago

[ Sync Now ] [ Disconnect ]
```

### Syncing

```text
Google Calendar
Syncing...
```

### Error

```text
Google Calendar
Sync failed
[ Try Again ]
```

Use existing EchoTask components and styling.

Do not redesign the settings page unnecessarily.

---

# 20. Backend/API Requirements

Before creating endpoints, inspect existing integration/API conventions.

Potential capabilities may include:

```text
GET    integration status
POST   initiate/connect calendar
GET    OAuth callback
GET    available calendars
POST   select/sync calendar
POST   sync now
DELETE disconnect
```

These are conceptual only.

Do not create endpoints that duplicate existing functionality.

Use the project's actual API versioning and URL conventions.

Document exact endpoints only after inspecting the current architecture.

---

# 21. Data Model Requirements

Only add persistent state required for a robust synchronization relationship.

Potential concepts include:

```text
GoogleAccount / integration
GoogleCalendar
GoogleCalendarSyncState
Meeting ↔ Google Event mapping
```

Do not create all of these automatically.

First determine whether existing models already cover them.

If new fields/models are necessary, document:

- purpose
- ownership
- unique constraints
- relationships
- deletion behavior
- synchronization state
- token/sensitive-data handling

---

# 22. Celery Task Requirements

The synchronization task must:

- operate for the correct user/calendar
- load authorized credentials safely
- refresh credentials when required by the existing auth design
- call the Google Calendar service
- apply changes transactionally where appropriate
- persist the new synchronization state
- retry transient failures
- distinguish authorization failures from temporary API failures
- avoid duplicate events
- produce useful logs

Do not swallow exceptions silently.

The task should not leave the system falsely reporting a successful synchronization.

---

# 23. Error Handling

Handle at minimum:

- user has not connected Google
- authorization denied
- invalid/revoked credentials
- token refresh failure
- Google API unavailable
- rate limiting
- invalid/expired sync token
- pagination failures
- malformed/unexpected event data
- database transaction failure
- duplicate mapping conflict
- Celery retry/failure

Classify errors as:

```text
User action required
Temporary retryable error
Permanent integration failure
Data consistency failure
```

Do not expose raw Google API errors to the end user when a safer message can be provided.

---

# 24. Dependencies

Use existing EchoTask infrastructure first.

Potential requirements may include a Google API client/library, but the agent must inspect the repository before adding anything.

For Python, follow the project's existing `uv`/`pyproject.toml` and requirements-file conventions.

Do not remove the existing requirements directory/files.

Do not introduce duplicate Google API clients if one already exists.

---

# 25. Dependency File Updates

If a Google Calendar client is required:

1. verify whether one already exists
2. verify which API/library version the project is currently using
3. update the existing dependency configuration
4. preserve the project's existing `requirements/` structure
5. synchronize the `uv.lock`/project dependency state using the project's normal workflow
6. document the reason for the dependency

Do not install dependencies merely because a library is commonly used.

---

# 26. Implementation Strategy

## Phase 1 — Current Implementation Audit

Complete the full audit first.

Produce:

```text
Current status:
Existing Google integration:
Existing OAuth integration:
Existing calendar service:
Existing models:
Existing endpoints:
Existing Celery tasks:
Existing frontend:
Existing documentation:
Missing functionality:
Incorrect functionality:
Recommended implementation scope:
```

---

## Phase 2 — Establish Authorization Dependency

If Google authorization already exists:

- reuse it
- confirm required scopes
- confirm secure token handling

If it does not exist:

- identify the dependency on the separate Google Account Authentication & Sync feature
- do not silently duplicate that work

---

## Phase 3 — Calendar Service

Implement or complete a dedicated Calendar service that handles Google API interactions and exposes application-level operations to the rest of EchoTask.

Keep raw provider-specific code isolated.

---

## Phase 4 — Initial Sync

Implement/complete:

```text
Calendar authorization
→ calendar discovery
→ initial event retrieval
→ pagination
→ event mapping
→ Meeting persistence
→ sync token persistence
```

---

## Phase 5 — Incremental Sync

Implement/complete:

```text
stored sync token
→ incremental event retrieval
→ create/update/delete handling
→ new sync token
```

Handle `410` by rebuilding synchronization state with a full sync. citeturn356950search2

---

## Phase 6 — Background Sync

Integrate with the existing Celery/Beat architecture.

Do not introduce another scheduler.

---

## Phase 7 — Frontend

Implement/complete the integration UI and sync status.

Reuse existing settings/integration components where present.

---

## Phase 8 — End-to-End Verification

Verify:

```text
Connect Google
    ↓
Authorize
    ↓
Select calendar
    ↓
Initial sync
    ↓
Meetings appear
    ↓
Change Google event
    ↓
Incremental sync
    ↓
EchoTask meeting updates
```

Also verify deletion/cancellation behavior and duplicate prevention.

---

# 27. Testing Strategy

## Unit Tests

Test:

- event mapping
- identity mapping
- date/time mapping
- recurrence handling
- sync state logic
- token handling
- pagination handling
- `410` recovery
- deletion handling
- update handling
- duplicate prevention
- authorization failure handling

---

## Integration Tests

Test the service against mocked Google API responses for:

- initial sync
- multi-page results
- incremental sync
- deleted event
- updated event
- invalid sync token
- API error
- expired authorization

Do not require live Google credentials for normal automated tests.

---

## Manual Tests

Use a real Google test account/calendar to verify:

1. Connect Google Calendar.
2. Authorize requested permissions.
3. Select the intended calendar.
4. Import events.
5. Confirm events appear as the correct EchoTask meetings.
6. Modify an event in Google Calendar.
7. Run synchronization.
8. Confirm EchoTask updates the corresponding meeting.
9. Cancel/delete an event.
10. Confirm EchoTask follows the documented deletion/cancellation behavior.
11. Disconnect Google Calendar.
12. Confirm existing EchoTask data remains consistent.

Do not test against a production Google account if a controlled development account can be used.

---

# 28. Verification Checklist

## Current Implementation

- [ ] Entire repository audited for Google Calendar functionality.
- [ ] Existing Google OAuth/account integration inspected.
- [ ] Existing Calendar service inspected.
- [ ] Existing Celery sync task inspected.
- [ ] Existing frontend integration UI inspected.
- [ ] Existing models inspected.
- [ ] Existing API endpoints inspected.
- [ ] Current status classified.
- [ ] Gaps and inconsistencies documented.

## Authorization

- [ ] Required Google scopes are intentional.
- [ ] Tokens are protected.
- [ ] User isolation is enforced.
- [ ] Disconnect behavior is defined.

## Calendar Sync

- [ ] Calendar discovery works.
- [ ] Initial sync works.
- [ ] Pagination works.
- [ ] Sync token is persisted.
- [ ] Incremental sync works.
- [ ] `410` recovery works.
- [ ] Updates are applied correctly.
- [ ] Deletions/cancellations are handled.
- [ ] Duplicate meetings are prevented.

## Background Processing

- [ ] Celery sync task works.
- [ ] Celery Beat integration works if used.
- [ ] Retry behavior works.
- [ ] Failures are visible.

## Frontend

- [ ] Connect state is clear.
- [ ] Connected state is clear.
- [ ] Sync status is visible.
- [ ] Manual sync works where implemented.
- [ ] Disconnect works.
- [ ] Errors are understandable.
- [ ] Responsive behavior works.
- [ ] Dark/light mode works.

## Regression

- [ ] Existing meeting creation still works.
- [ ] Existing upload workflow still works.
- [ ] Existing recording workflow is unaffected.
- [ ] Existing transcription workflow is unaffected.
- [ ] Existing task/notification workflows are unaffected.

---

# 29. Documentation Updates

Update all affected documentation before marking the unit complete.

At minimum inspect/update:

- `architecture.md`
- `database-design.md`
- `api-specification.md`
- `processing-pipeline.md`
- `testing-specification.md`
- `code-standards.md`
- relevant frontend/settings documentation
- project overview/feature documentation

Documentation must describe the implementation that actually exists.

Document:

- Google Calendar integration boundary
- authorization dependency
- calendar selection
- initial sync
- incremental sync
- event-to-Meeting relationship
- background synchronization
- failure/recovery behavior

---

# 30. Architectural Updates

Document the architectural boundary:

```text
Google OAuth / Account Connection
            ↓
Google Calendar Integration Service
            ↓
Calendar API
            ↓
Calendar Sync Task
            ↓
Meeting Mapping/Persistence
            ↓
EchoTask Meeting System
```

The integration should not make the Meeting model or core processing pipeline dependent on Google-specific implementation details.

A Google Calendar event is an external source of meeting metadata, not a replacement for the EchoTask Meeting domain object.

Imported meetings should still respect EchoTask invariants.

---

# 31. Completion Criteria

This unit is complete only when:

1. The Current Implementation Audit has been completed.
2. Existing Google functionality has been reused where appropriate.
3. The final implementation status is documented.
4. Google authorization is correctly integrated or its dependency is explicitly documented.
5. The required calendar permissions are minimal and intentional.
6. A user can connect the intended Google Calendar.
7. Calendar selection/discovery works where required.
8. Initial synchronization works.
9. Pagination works.
10. Sync tokens are persisted correctly.
11. Incremental synchronization works.
12. Invalid/expired sync tokens trigger the documented recovery path.
13. Event updates are reflected correctly.
14. Event deletions/cancellations follow the documented behavior.
15. Duplicate EchoTask meetings are prevented.
16. Calendar synchronization runs through the existing Celery architecture where background processing is required.
17. User isolation and token security are enforced.
18. The frontend clearly communicates connection and synchronization status.
19. Existing EchoTask meeting/upload/transcription/task functionality remains intact.
20. Documentation has been updated and committed with the implementation.
21. Real Google test-calendar synchronization has been successfully verified.

---

# 32. Handoff / Relationship to Other Features

This feature should establish:

```text
Google Calendar
      ↓
Scheduled EchoTask Meeting
      ↓
Browser Recording / Audio Upload
      ↓
Transcription
      ↓
AI Insights
      ↓
Tasks / Decisions / Risks / Follow-ups
```

Google Calendar should provide meeting scheduling/context, not duplicate EchoTask's recording and intelligence pipeline.

The separate **Google Account Authentication & Sync** feature must own the broader Google account connection/token lifecycle if that capability is not already present.

Do not duplicate that authentication architecture here.

---

# 33. Agent Working Rules

Before implementation:

- inspect first
- search the entire repository
- classify current implementation status
- identify existing Google OAuth/account functionality
- identify existing Calendar functionality
- identify existing Celery sync behavior
- identify existing data models
- identify existing frontend controls
- confirm exact files before modifying them

During implementation:

- reuse existing functionality
- avoid duplicate OAuth/calendar services
- preserve existing authentication
- preserve existing meeting invariants
- use the existing Celery architecture
- keep provider-specific logic isolated
- minimize Google permissions
- do not rewrite working functionality
- do not change unrelated features

After implementation:

- run automated tests
- run integration tests
- perform a controlled real-Google synchronization test
- verify initial and incremental sync
- verify update/delete behavior
- verify duplicates are prevented
- verify permissions and isolation
- update documentation
- report what already existed, what was missing, and what changed

---

# 34. Final Agent Report

At the end of implementation, provide:

## Current Implementation Status

```text
NOT IMPLEMENTED
PARTIALLY IMPLEMENTED
FULLY IMPLEMENTED
IMPLEMENTED BUT INCOMPLETE/INCORRECT
```

## Existing Functionality Found

List the relevant existing:

- OAuth/account components
- Calendar services
- models
- endpoints
- Celery tasks
- frontend components

## Changes Made

List:

- file
- class/function/component
- purpose

## Functionality Reused

Explain what was reused instead of recreated.

## Synchronization Design

Explain:

- initial sync
- incremental sync
- sync token handling
- pagination
- update/delete behavior
- recovery

## Verification

Report:

- automated tests
- integration tests
- real Google test account/calendar test
- initial sync result
- incremental sync result
- deletion/update result
- duplicate prevention result

## Remaining Limitations

Clearly identify intentionally deferred functionality.

## Final Verdict

Use exactly one:

**FULLY IMPLEMENTED**

**PARTIALLY IMPLEMENTED**

**NOT IMPLEMENTED**

The verdict must reflect the actual repository state and verification evidence, not the intended design.
