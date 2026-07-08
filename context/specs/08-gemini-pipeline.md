# Unit 8 — Gemini AI Processing Pipeline

## Goal

Implement the asynchronous AI intelligence pipeline that analyzes completed meeting transcripts using Google Gemini and converts unstructured transcript content into validated structured meeting intelligence including summaries, tasks, decisions, risks, and questions.

The completed unit will create the foundation for EchoTask's AI understanding layer by introducing the Gemini service layer, prompt engine, structured output validation, Celery AI processing stage, and persistent storage of AI-generated insights.

---

# Design

## AI Processing Philosophy

EchoTask treats AI processing as a controlled transformation pipeline:

```

Transcript

↓

Context Preparation

↓

Gemini Analysis

↓

Structured JSON Output

↓

Schema Validation

↓

Business Validation

↓

Database Persistence

↓

Human Review

```

AI output must never directly become final application data.

Every AI-generated object must pass through validation before being stored.

---

# User Experience Design

After transcription completes from Unit 6:

Current state:

```

Meeting

↓

Transcript Available

```

New state:

```

Meeting

↓

Transcript Available

↓

AI Processing

↓

Meeting Intelligence Available

```

The Meeting Details page should display AI processing progress.

---

## AI Processing Status Display

The UI should support:

| State | Description |
|---|---|
| TRANSCRIBED | Transcript ready for analysis |
| AI_PENDING | Waiting for Gemini worker |
| ANALYZING | Gemini processing transcript |
| VALIDATING | Checking AI response |
| INSIGHTS_READY | Results stored |
| FAILED | Processing error |

---

# AI Results Interface

After successful processing, users should see:

## Summary Card

Displays:

- Meeting summary
- Processing date
- AI model used
- Confidence information


## Insights Cards

Display:

### Tasks

Example:

```

Prepare quarterly report

Owner:
Not assigned

Deadline:
Not detected

Confidence:
91%

```

---

### Decisions

Example:

```

The team approved the migration plan.

Timestamp:
00:24:15

```

---

### Risks

Example:

```

Database migration may exceed deadline.

Confidence:
87%

```

---

### Questions

Example:

```

Who will manage deployment?

Confidence:
82%

```

---

# Structural Architecture

The AI layer follows this structure:

```

backend/

```
services/

    ai/

        gemini_client.py

        prompt_engine.py

        extraction_service.py

        validators.py

        schemas.py

        prompts/

            meeting_analysis.py
```

```

---

# Implementation

# 1. AI Service Layer

Create a dedicated AI service layer.

All Gemini communication must happen through this layer.

The following are prohibited:

```

Views → Gemini

Models → Gemini

Frontend → Gemini

```

The correct flow:

```

Celery Worker

↓

AI Service

↓

Gemini API

```

---

# 2. Gemini Client Implementation

Create:

```

services/ai/gemini_client.py

```

Responsibilities:

- Gemini authentication
- API communication
- Timeout management
- Rate-limit handling
- Retry handling
- Response extraction


Configuration:

Environment variable:

```

GEMINI_API_KEY=

```

Model configuration:

```

GEMINI_MODEL=gemini-2.5-flash

```

The model must never be hardcoded.

---

# 3. Gemini Model Selection

The default model:

```

gemini-2.5-flash

```

Reason:

- Fast inference
- Cost efficient
- Suitable for asynchronous processing
- Strong structured output support

Future models can be introduced through configuration.

Example:

```

GEMINI_MODEL=gemini-2.5-pro

```

---

# 4. Prompt Engine

Create:

```

services/ai/prompt_engine.py

```

The prompt engine manages:

- system instructions
- extraction instructions
- prompt versions
- context formatting


Prompt structure:

```

System Prompt

*

Meeting Context

*

Transcript Segments

*

Output Schema Rules

```

---

# 5. Prompt Storage

Store prompts in:

```

services/ai/prompts/

```

Example:

```

prompts/

```
meeting_analysis.py

summary_generation.py
```

```

Each prompt must contain:

```

PROMPT_VERSION = "1.0"

```

Prompt versions must be stored with AI results.

---

# 6. Transcript Preparation

Before sending to Gemini:

Retrieve:

- Transcript metadata
- Transcript segments
- Meeting information


Input format:

```

Meeting Information

*

Transcript Segments

*

Extraction Instructions

```

Example:

```

Segment 1
00:01:20

"We need to finish deployment by Friday."

```

---

# 7. Transcript Chunking

Large meetings may exceed context limits.

Implement basic chunking.

Pipeline:

```

Transcript

↓

Token Estimation

↓

Chunk Creation

↓

Gemini Processing

↓

Result Combination

↓

Validation

```

Rules:

- Preserve segment IDs
- Never split transcript references
- Maintain chronological order

### Result Combination / Validation (Deduplication & Conflict Resolution)

After each chunk is processed by Gemini, the Result Combination step merges outputs into a single consolidated result:

- **Deduplication**: Tasks, decisions, risks, and questions are deduplicated by `transcript_segment_id`. If two chunks produce an item for the same segment, keep the one with the higher `confidence` score.
- **Conflict resolution**: When two chunks produce contradictory items for the same segment (e.g., different task titles), keep the item from the earlier chronological chunk and discard the later one. Log the conflict for audit.
- **Summary merging**: Chunk summaries are concatenated chronologically. A single final consolidation pass (`consolidate_summary`) is run over the concatenated text to produce a cohesive meeting summary.
- **Single consolidation pass**: All deduplication and merging runs exactly once after all chunks complete, never incrementally. This prevents overlapping decisions and duplicate risks.

The Transcript Chunking section above feeds into this Result Combination step, which precedes the final Validation pass.

---

# 8. Structured Output Schema

All Gemini responses must follow strict schemas.

Use Pydantic models.

Create:

```

services/ai/schemas.py

````

---

## Meeting Intelligence Schema

Example:

```json
{
 "summary": "...",

 "tasks": [],

 "decisions": [],

 "risks": [],

 "questions": []
}
````

---

## Task Schema

Required:

```
title

description

transcript_segment_id

confidence
```

Optional:

```
owner

deadline
```

---

## Decision Schema

Required:

```
content

transcript_segment_id

confidence
```

---

## Risk Schema

Required:

```
description

transcript_segment_id

confidence
```

---

## Question Schema

Required:

```
content

transcript_segment_id

confidence
```

---

# 9. Validation Pipeline

AI responses must pass:

```
Gemini Response

↓

JSON Parsing

↓

Pydantic Validation

↓

Business Validation

↓

Database Save
```

Invalid responses are rejected.

No partial invalid data is stored.

---

# 10. Database Models

Create models for structured AI output.

---

# MeetingInsight

Stores meeting-level intelligence.

Fields:

```
id

meeting

summary

processing_status

model_used

prompt_version

processing_started_at

processing_completed_at

processing_duration

error_message

retry_count

failure_timestamp

created_at
```

---

# ExtractedTask

Stores AI-generated task drafts.

Fields:

```
id

meeting

transcript_segment

title

description

owner

deadline

confidence

status

created_at
```

Status:

```
DRAFT
APPROVED
REJECTED
```

---

# Decision

Fields:

```
id

meeting

transcript_segment

content

confidence

created_at
```

---

# Risk

Fields:

```
id

meeting

transcript_segment

description

confidence

created_at
```

---

# Question

Fields:

```
id

meeting

transcript_segment

content

confidence

created_at
```

---

# 11. Celery AI Processing Stage

Create:

```
workers/tasks/ai_processing.py
```

Pipeline:

```
Transcript Completed

↓

Trigger AI Task

↓

Load Transcript

↓

Prepare Context

↓

Call Gemini

↓

Validate Response

↓

Store Insights

↓

Update Status
```

---

# 12. Retry System

Use Celery retries.

Policy:

```
Attempt 1

↓

30 seconds

↓

Attempt 2

↓

2 minutes

↓

Attempt 3

↓

Failure
```

After failure:

Store:

* error message
* retry count
* failure timestamp

---

# 13. Human Review Boundary

AI outputs are drafts.

The pipeline becomes:

```
Gemini

↓

Draft Intelligence

↓

Human Review

↓

Approved Data

↓

Task System
```

Unit 8 does not create approval workflows.

That belongs to the future AI Review Unit.

---

# 14. Frontend Integration

Add AI result components:

```
components/

    insights/

        SummaryCard.tsx

        TaskInsightCard.tsx

        DecisionCard.tsx

        RiskCard.tsx

        QuestionCard.tsx

        ProcessingStatus.tsx
```

---

# 15. API Endpoints

Create:

```
GET /api/v1/meetings/{id}/insights/

GET /api/v1/meetings/{id}/ai-status/
```

No AI editing endpoints.

---

# Dependencies

## Python Dependencies

Add to:

```
backend/requirements/base.txt
```

during Unit 8 implementation:

```
# Google Gemini
google-genai

# Data validation
pydantic

# Existing async processing
celery
django-celery-results
django-celery-beat
redis
```

---

## Installation

EchoTask continues using uv.

Install dependencies:

```bash
uv pip install -r backend/requirements/base.txt
```

# Dependency File Updates

This unit introduces the Google Gemini AI integration layer. The required Gemini SDK must be added to the existing dependency structure before implementation begins.

The project will continue using the existing requirements folder structure:

```

backend/
└── requirements/
├── base.txt
├── development.txt
└── production.txt

````

The dependency manager remains **uv**. The requirements files are not replaced or migrated.

---

## backend/requirements/base.txt

Add the Gemini SDK dependency:

```txt
# Google Gemini AI Integration
google-genai
````

This package provides:

* Gemini API client access
* AI model communication
* Prompt execution
* Structured response handling
* Future support for Gemini model upgrades

---

## backend/requirements/development.txt

No direct changes required.

The file should continue inheriting from `base.txt`:

```txt
-r base.txt
```

Development-only packages remain separate from application runtime dependencies.

---

## backend/requirements/production.txt

No direct changes required.

The file should continue inheriting from `base.txt`:

```txt
-r base.txt
```

The production environment receives Gemini support automatically through the base dependency file.

---

## Installation

After updating `base.txt`, install the new dependency using uv:

```bash
uv pip install -r backend/requirements/base.txt
```

The installation should be verified before continuing with Gemini service implementation.

---

## Environment Configuration

The Gemini API key must never be stored in source code.

Add the following environment variable:

```env
GEMINI_API_KEY=your_api_key_here
```

Optional model configuration:

```env
GEMINI_MODEL=gemini-2.0-flash
```

The AI service layer must read these values from environment configuration.

---

## Security Rules

The following rules become permanent:

* Gemini API keys must only exist in environment variables.
* API keys must never be committed to Git.
* API keys must never appear in frontend code.
* AI credentials must never be stored in PostgreSQL.
* Gemini communication must only occur through the backend service layer.
* Celery workers must access Gemini through approved service modules only.

---

## Verification

Confirm:

* `google-genai` installs successfully.
* Django can load `GEMINI_API_KEY`.
* Backend service layer can initialize a Gemini client.
* Celery workers can access Gemini configuration.
* API keys are excluded from version control.

```

---

# Verification Checklist

## Backend

Verify:

* Django starts successfully
* Database migrations succeed
* Gemini API connection works
* Environment variables load correctly
* AI service layer initializes correctly

---

## AI Pipeline

Verify:

```
Transcript

↓

Gemini

↓

JSON Response

↓

Validation

↓

Database
```

works successfully.

---

## Structured Output

Verify:

* Summary generated
* Tasks extracted
* Decisions extracted
* Risks extracted
* Questions extracted
* Transcript references preserved

---

## Validation

Test:

Invalid JSON

Expected:

```
Rejected
```

Missing required fields

Expected:

```
Validation Error
```

Incomplete AI output

Expected:

```
Not Stored
```

---

## Celery Worker

Verify:

* AI task enters queue
* Worker receives task
* Gemini processing executes
* Retry works
* Failures update status

---

## Frontend

Verify:

* Processing status displays
* Summary card renders
* Insight cards render
* Empty states work
* Error states work

---

## Security

Verify:

* API key stored only in environment variables
* Frontend never accesses Gemini
* Users only access authorized meetings

---

# Architectural Updates

## AI Processing Architecture

EchoTask now officially follows:

```
Audio

↓

Whisper

↓

Transcript

↓

Gemini

↓

Structured Intelligence

↓

Human Review

↓

Execution
```

---

# AI Service Boundary

Permanent rule:

All AI providers must be accessed through:

```
services/ai/
```

No direct provider calls are allowed elsewhere.

---

# AI Output Rule

Permanent rule:

```
AI Output

↓

Validation

↓

Persistence
```

Never:

```
AI Output

↓

Database
```

---

# Transcript Traceability Rule

Every AI-generated object must reference:

```
TranscriptSegment
```

This guarantees:

* explainability
* auditability
* future playback navigation

---

# AI Draft Rule

AI-generated tasks are never immediately executable.

They remain:

```
DRAFT
```

until reviewed.

---

# Documentation Updates

Update:

---

# architecture.md

Add:

AI Processing Layer:

```
Transcript

↓

Gemini Service

↓

Validation

↓

Structured Insights
```

Update worker responsibilities:

Add:

* AI inference
* prompt management
* output validation

---

# project-overview.md

Update workflow:

Add:

```
Transcript

↓

AI Analysis

↓

Structured Meeting Intelligence
```

---

# database-design.md

Add:

* MeetingInsight
* ExtractedTask
* Decision
* Risk
* Question

---

# ai-pipeline.md

Document:

* Gemini architecture
* prompt engine
* validation flow
* retry strategy
* chunking strategy

---

# code-standards.md

Add:

AI rules:

* Provider calls only through services
* Prompts require versions
* AI outputs require schemas
* No direct AI database writes

---

# ui-context.md

Add:

AI insight cards:

* Summary card
* Task cards
* Decision cards
* Risk cards
* Question cards

---

# api-specification.md

Add:

```
GET /api/v1/meetings/{id}/insights/

GET /api/v1/meetings/{id}/ai-status/
```

---

# testing-specification.md

Add tests for:

* Gemini integration
* Schema validation
* Retry handling
* Invalid responses
* Permission handling
* Insight rendering

---

# CHANGELOG.md

Add:

```
Added Gemini AI processing pipeline.

Added structured meeting intelligence extraction.

Added AI validation layer.
```

---

# Completion Criteria

Unit 8 is complete when:

* Gemini integration works
* AI service layer exists
* Prompts are versioned
* Transcript analysis runs asynchronously
* Structured outputs are validated
* Insights are stored correctly
* AI results appear in the dashboard
* Retry handling works
* Documentation is synchronized
* Dependency files are updated

After completion, EchoTask will have transformed from a transcription system into an AI meeting intelligence platform capable of understanding conversations and generating actionable structured information.

```
```
