# Unit 9 — AI Intelligence UI Panel

## Part 2 — Implementation Specification

---

# 3. Implementation

## 3.1 Frontend Component Architecture

The AI Intelligence UI Panel must be implemented as a modular frontend feature inside the Next.js application.

The frontend is responsible only for:

- Rendering AI-generated insights
- Managing UI state
- Displaying confidence levels
- Allowing navigation between transcript and insights

The frontend must NOT:

- Generate AI responses
- Process transcripts
- Validate AI output
- Modify database records directly

All data must come from backend REST APIs.

---

## Component Structure

Recommended structure:

```

frontend/
└── components/
    └── meetings/
        └── ai/
            ├── IntelligencePanel.tsx
            ├── SummaryCard.tsx
            ├── RiskList.tsx
            ├── DecisionList.tsx
            ├── QuestionList.tsx
            ├── ConfidenceBadge.tsx
            ├── InsightItem.tsx
            └── SourceReference.tsx

```

---

# 3.2 Intelligence Panel Layout

The AI panel should appear as a right-side drawer attached to the transcript viewer.

Layout:

```

---

| Transcript Viewer              | AI Insights |
|                                |             |
| Speaker 1                      | Summary     |
| 00:01 Hello everyone...        | ----------- |
|                                | Text        |
| Speaker 2                      |             |
| 00:15 We decided that...       | Decisions   |
|                                | ----------- |
|                                | Risks       |
|                                | ----------- |
|                                | Questions   |
------------------------------------------------

```

---

## Panel Behaviour

The drawer should support:

### Open State

Displays:

- AI generated summary
- Extracted decisions
- Identified risks
- Open questions
- Confidence information


### Closed State

Shows:

- Small AI button/icon
- User can reopen the panel

---

## Responsive Behaviour

Desktop:

```

Transcript      AI Panel
70%             30%

```

Tablet:

```

## Transcript

AI Drawer Overlay

```

Mobile:

```

Transcript

[AI Insights Button]

Opens full screen panel

```

---

# 3.3 Data Fetching Layer

AI insights must be retrieved through backend APIs.

Example API:

```

GET /api/v1/meetings/{meeting_id}/insights/

````

Response:

```json
{
    "summary": {
        "content": "The team discussed project deadlines..."
    },

    "decisions": [
        {
            "text": "Deploy version two next week",
            "confidence": 0.91,
            "timestamp": "00:14:32"
        }
    ],

    "risks": [
        {
            "text": "Database migration delay",
            "confidence": 0.84,
            "timestamp": "00:22:10"
        }
    ],

    "questions": [
        {
            "text": "Who will handle testing?",
            "confidence": 0.76,
            "timestamp": "00:30:05"
        }
    ]
}
````

---

# 3.4 API Integration

Create frontend API service:

```
frontend/
└── services/
    └── meetings/
        └── ai-intelligence.service.ts
```

Responsibilities:

* Request AI insights
* Handle loading state
* Handle errors
* Cache retrieved results

Example:

```typescript
export async function getMeetingInsights(
    meetingId:string
){

    return apiClient.get(
        `/api/v1/meetings/${meetingId}/insights/`
    )

}
```

---

# 3.5 State Management

The intelligence panel requires:

## Local UI State

Managed with React state:

```typescript
const [isOpen,setIsOpen] = useState(false)
```

Used for:

* Drawer visibility
* Selected insight
* Expanded cards

---

## Server State

Managed using:

* React Query / TanStack Query

Responsibilities:

* Fetch AI insights
* Cache results
* Refresh when required
* Handle loading states

Example:

```
Meeting Page
      |
      |
useMeetingInsights()
      |
      |
GET /api/v1/meetings/{id}/insights/
```

---

# 3.6 Insight Card Components

Each AI output type receives its own component.

---

## Summary Card

Displays:

* Meeting overview
* Generated summary
* Expand/collapse option

Example:

```
Summary

The meeting focused on improving
deployment workflow.

[Expand]
```

---

## Decision Card

Displays:

* Decision text
* Confidence score
* Transcript timestamp

Example:

```
Decision

Deploy production release Friday

Confidence:
█████████░ 91%

Jump to transcript
```

---

## Risk Card

Displays:

* Risk description
* Severity indicator
* Confidence

Example:

```
Risk

Testing resources may delay launch

Confidence:
84%
```

---

## Question Card

Displays:

* Unanswered questions
* Timestamp reference

Example:

```
Question

Who owns database migration?

00:30:05
```

---

# 3.7 Confidence Visualization System

Confidence values are stored as decimals:

Example:

```
0.91
0.76
0.54
```

Frontend converts them:

```
confidence * 100
```

Example:

```
0.91 → 91%
```

---

Visualization options:

## High Confidence

```
80-100%

██████████
```

---

## Medium Confidence

```
50-79%

███████░░░
```

---

## Low Confidence

```
Below 50%

█████░░░░░
```

---

Confidence rules:

```
>= 0.80
HIGH

0.50 - 0.79
MEDIUM

< 0.50
LOW
```

---

# 3.8 Transcript Synchronization

AI insights must link back to transcript locations.

Every insight should contain:

```
transcript_segment_id
timestamp_start
timestamp_end
```

Example:

```json
{
"text":"Deploy next Friday",
"timestamp_start":845,
"timestamp_end":860
}
```

---

When user clicks:

```
Jump to transcript
```

The system should:

1. Close or minimize AI card
2. Locate transcript segment
3. Scroll into view
4. Highlight segment

Flow:

```
AI Insight
     |
     |
timestamp
     |
     |
Transcript Viewer
     |
     |
Highlighted Segment
```

---

# 3.9 Loading States

While AI results are loading:

Display:

```
Generating meeting intelligence...

████████
████
██████
```

Use skeleton loaders.

---

# 3.10 Error Handling

Possible states:

## AI Processing Pending

```
AI analysis is still processing.
Check back shortly.
```

---

## AI Processing Failed

```
Unable to generate insights.

Retry available.
```

---

## No Insights

```
No intelligence generated for this meeting.
```

---

# 3.11 Backend Requirements

Unit 9 assumes Unit 8 provides:

Database model:

```
AIInsight  → unified model storing summary, decisions, risks, and questions
```

Example relationship:

```
Meeting
   |
   |
AIInsight
   |
   |
TranscriptSegment
```

All AI output types (summary, decisions, risks, questions) are stored within `AIInsight`; there are no separate `Insight`, `Decision`, `Risk`, `Question`, or `Summary` models.

---

Backend endpoint responsibilities:

```
GET /api/v1/meetings/{id}/insights/
```

Must:

* Verify user permission
* Retrieve approved AI outputs
* Return structured JSON
* Never expose raw AI responses

---

# 4. Dependencies

## Existing Dependencies

From Unit 2:

* Next.js 15
* React
* Tailwind CSS
* shadcn/ui

---

## New Frontend Packages

Add:

```bash
npm install @tanstack/react-query
```

Purpose:

* API state management
* caching
* loading states

Install icons:

```bash
npm install lucide-react
```

Purpose:

* AI icon
* drawer controls
* navigation icons

---

## Optional Animation Package

Recommended:

```bash
npm install framer-motion
```

Purpose:

* Smooth drawer animation
* Card transitions

---

## Backend Dependencies

No new backend packages required.

Unit 9 consumes Unit 8 AI outputs.

---

# 5. Verification Checklist

## UI Verification

* [ ] AI panel opens and closes correctly
* [ ] Panel works on desktop, tablet, and mobile
* [ ] Transcript remains readable while panel is open
* [ ] Cards display correctly

---

## Data Verification

* [ ] AI summary appears
* [ ] Decisions appear
* [ ] Risks appear
* [ ] Questions appear
* [ ] Confidence scores display correctly

---

## Transcript Linking Verification

* [ ] Every insight has transcript reference
* [ ] Clicking insight jumps to transcript
* [ ] Correct transcript segment highlights

---

## API Verification

* [ ] Frontend retrieves insights from backend API
* [ ] Unauthorized users cannot access insights
* [ ] Empty states handled correctly
* [ ] Failed AI processing handled correctly

---

## Architecture Verification

* [ ] No AI logic exists in frontend
* [ ] No direct database access from frontend
* [ ] Backend remains source of truth
* [ ] Existing Unit 8 pipeline remains unchanged

---

## Final Visible Result

After completing Unit 9:

A user opens a completed meeting and sees:

```
------------------------------------------------
Transcript              | AI Intelligence

Speaker transcript      | Summary
with timestamps         |
                        | Decisions
                        |
                        | Risks
                        |
                        | Questions
                        |
                        | Confidence levels

                        |
                        | Click insight →
                        | transcript location
------------------------------------------------
```

The meeting is no longer only a transcript; it becomes an interactive AI-generated knowledge workspace.

```
```
