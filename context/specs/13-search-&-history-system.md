# Unit 13 — Search & History System Specification

## Goal

Implement a searchable meeting intelligence history system that allows users to quickly find meetings, transcripts, AI insights, and generated tasks using PostgreSQL-powered full-text search.

The system will provide a unified search experience across EchoTask data while preserving traceability between meetings, transcript segments, decisions, risks, questions, and tasks.

---

# Design

## 1. Search Experience Design

The search system will be designed as a central knowledge retrieval layer rather than a simple task lookup feature.

Users should be able to search:

* Meeting titles
* Meeting descriptions
* Transcript content
* AI-generated summaries
* Decisions
* Risks
* Questions
* Task titles
* Task descriptions
* Assigned users

The search interface will prioritize returning actionable information instead of only matching text.

Example:

User searches:

```
"database migration deadline"
```

The system should return:

```
Meeting:
Backend Planning Meeting

Matched Transcript:
"John will complete the database migration before Friday."

Generated Task:
Complete database migration

Deadline:
Friday
```

---

# 2. Search UI Structure

The frontend will contain a dedicated search page.

Location:

```
/frontend/app/search
```

The page will contain:

## Search Header

Components:

* Search input field
* Search button
* Filter controls
* Recent searches

Example:

```
--------------------------------
 Search meetings, tasks, decisions

 [ database migration       ]

 Filters:
 [Meetings] [Tasks] [Insights]

 Date:
 [Last 7 days ▼]

--------------------------------
```

---

## Search Results Layout

Results will be displayed as grouped categories.

Example:

```
Search Results

Meetings (3)

--------------------------------

Backend Architecture Review

Match:
"Migration strategy was discussed..."

Created:
12 July 2026


Tasks (2)

--------------------------------

Complete database migration

Assigned:
John

Status:
IN_PROGRESS


Insights (4)

--------------------------------

Decision:
PostgreSQL will remain primary database
```

---

# 3. Structural Decisions

## Backend Ownership

Search logic belongs entirely inside Django.

The frontend will:

* send search requests
* display results
* handle filtering UI

The frontend will NOT:

* search locally
* process transcript data
* filter database results

---

## Search Strategy

EchoTask will use PostgreSQL native full-text search.

Reasons:

* Already using PostgreSQL
* No additional search infrastructure required
* Good performance for university deployment
* Supports ranking and relevance scoring
* Supports future scaling

No Elasticsearch or external search engine will be introduced.

---

# Implementation

# 1. Database Search Configuration

## PostgreSQL Extensions

Enable PostgreSQL text search capabilities.

Migration:

```
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```

Purpose:

* Improve similarity searching
* Support typo tolerance

---

# 2. Searchable Models

The search system will index:

## Meeting Model

Fields:

```
title
description
summary
created_at
participants
```

---

## TranscriptSegment Model

Fields:

```
content
speaker
timestamp
```

---

## Task Model

Fields:

```
title
description
status
assigned_user
deadline
```

---

## Insight Models

Fields:

```
summary
decision_text
risk_description
question_text
```

---

# 3. Search Vector Implementation

Each searchable object will generate a PostgreSQL search vector.

Example:

Meeting:

```
SearchVector(
    "title",
    weight="A"
)
+
SearchVector(
    "description",
    weight="B"
)
+
SearchVector(
    "summary",
    weight="A"
)
```

Ranking:

```
Title match
    >
Summary match
    >
Transcript match
    >
Description match
```

---

# 4. Search Service Layer

Create:

```
backend/services/search_service.py
```

Responsibilities:

* Build search queries
* Apply filters
* Rank results
* Combine results from multiple models
* Enforce permission-scoped access — queries are filtered to only meetings, transcripts, tasks, and insights the caller can access

### Permission Scoping

The `SearchService.search` method must accept the requesting `user` and scope every subquery through the same `accessible_meetings()` helper defined in `services/access_control.py` (Unit 14):

- **Meeting results**: filtered to `accessible_meetings(user)`
- **Transcript results**: filtered to segments belonging to `accessible_meetings(user)`
- **Task results**: filtered to tasks whose `meeting` is in `accessible_meetings(user)` AND where the user is the `assigned_to` user OR a meeting owner/participant
- **Insight results**: filtered to insights belonging to `accessible_meetings(user)`

The `GET /api/search/` endpoint must pass `request.user` to the search service so combined/multi-model ranking operates only on the user's permitted subset.

Example:

```
SearchService.search(
    query="database migration",
    filters={
        "type":"tasks",
        "date":"last_month"
    }
)
```

Returns:

```
{
 meetings: [],
 tasks: [],
 insights: []
}
```

---

# 5. Search API

Create Django REST endpoints.

Location:

```
apps/search/
```

---

## Endpoint

```
GET /api/search/
```

Parameters:

```
q=
type=
date_from=
date_to=
user=
status=
```

Example:

```
GET /api/search/?q=migration&type=tasks
```

Response:

```json
{
 "query":"migration",

 "results":[
   {
    "type":"task",
    "id":12,
    "title":"Complete migration",
    "meeting_id":4,
    "transcript_segment_id":87,
    "timestamp":"00:25:40",
    "confidence":0.92
   }
 ]
}
```

---

# 6. Filtering System

Users can filter results by:

## Content Type

Options:

```
All

Meetings

Tasks

Decisions

Risks

Questions
```

---

## Date Range

Options:

```
Today

Last 7 days

Last month

Custom range
```

---

## User

Filter:

```
Created by

Assigned user

Meeting participant
```

---

## Task Status

Available:

```
TODO

IN_PROGRESS

DONE

BLOCKED
```

---

# 7. Transcript Traceability

Search results must preserve EchoTask's core invariant:

> Every generated task must be traceable to its transcript source.

When a task result is returned:

Include:

```
meeting_id

transcript_segment_id

timestamp
```

Example:

```json
{
"title":"Prepare report",

"source":{
 "meeting":45,
 "timestamp":"00:23:14"
}
}
```

Frontend can navigate directly to:

```
/meetings/{id}/transcript?timestamp=1394
```

---

# 8. Search Result Highlighting

Matched text should be highlighted.

Example:

Original:

```
The database migration will happen Friday.
```

Display:

```
The <highlight>database migration</highlight>
will happen Friday.
```

Implementation:

Use PostgreSQL:

```
ts_headline()
```

---

# 9. Frontend Implementation

Location:

```
frontend/app/search
```

Components:

```
components/search/

SearchBar.tsx

SearchFilters.tsx

SearchResults.tsx

SearchResultCard.tsx
```

---

## Search State Management

Store:

```
query

filters

results

loading state

pagination
```

---

## Result Cards

Different UI based on type.

Meeting card:

```
Title
Date
Participants
Summary preview
```

Task card:

```
Task name
Status
Assigned user
Deadline
Source meeting
```

Insight card:

```
Decision/Risk/Question
Confidence score
Meeting reference
```

---

# 10. Pagination

Search results must support pagination.

Backend:

```
limit = 20
offset = page * 20
```

Frontend:

```
Load more button
```

---

# Dependencies

## Backend Packages

Most functionality is included in Django/PostgreSQL.

Required:

```
django-filter
```

Purpose:

* API filtering

Install:

```
pip install django-filter
```

---

Optional improvement:

```
psycopg[binary]
```

Purpose:

* PostgreSQL advanced features

Install:

```
pip install psycopg[binary]
```

---

## Frontend Packages

No additional major dependencies required.

Existing stack:

```
Next.js 15
React
Tailwind CSS
shadcn/ui
```

Optional:

```
date-fns
```

Purpose:

* Date filtering UI

Install:

```
pnpm add date-fns
```

---

# Verification Checklist

## Database

* [ ] PostgreSQL full-text search extension enabled
* [ ] Search indexes created
* [ ] Meeting content is searchable
* [ ] Transcript content is searchable
* [ ] Task content is searchable
* [ ] AI insights are searchable

---

## Backend

* [ ] Search service layer created
* [ ] Search API endpoint works
* [ ] Filters work correctly
* [ ] Ranking produces relevant results
* [ ] Pagination works
* [ ] Permissions are enforced

---

## Traceability

* [ ] Search results link back to meetings
* [ ] Tasks link to transcript segments
* [ ] Timestamp navigation works
* [ ] Users cannot access unauthorized meetings

---

## Frontend

* [ ] Search page loads correctly
* [ ] Search input works
* [ ] Filters update results
* [ ] Result cards display correctly
* [ ] Loading states exist
* [ ] Empty results state exists

---

## Performance

* [ ] Common searches return under 10 seconds
* [ ] Database indexes are used
* [ ] Large transcripts do not freeze UI
* [ ] Pagination prevents excessive loading

---

## Final Success Criteria

Unit 13 is complete when users can:

1. Search all meeting history from one interface.
2. Find tasks generated from meetings.
3. Retrieve decisions and risks from previous discussions.
4. Navigate from search results directly to transcript evidence.
5. Access organizational memory created by EchoTask.
