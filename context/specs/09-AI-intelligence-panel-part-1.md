# Unit 9 — AI Intelligence UI Panel

## Goal

Implement the AI Intelligence user interface that displays Gemini-generated meeting insights alongside the transcript. Users must be able to view summaries, decisions, risks, and questions in a contextual right-side panel with confidence visualization and direct links back to transcript evidence.

The completed unit should provide a complete AI review experience where users can understand meeting intelligence without leaving the transcript workspace.

---

# Design

## 1. User Experience Design

The AI Intelligence Panel extends the Meeting Details experience created in previous units.

The transcript remains the primary workspace, while AI-generated information appears as a contextual assistant layer.

The user workflow becomes:

```
Open Meeting
      ↓
View Transcript
      ↓
Open AI Intelligence Panel
      ↓
Review Summary
      ↓
Inspect Decisions
      ↓
Review Risks
      ↓
Explore Questions
      ↓
Jump Back To Transcript Evidence
```

The AI panel should help users answer:

* What was discussed?
* What decisions were made?
* What risks were identified?
* What questions remain unresolved?
* How confident is the AI?

---

# 2. Layout Architecture

## Desktop Layout

The meeting page uses a two-panel workspace.

```
--------------------------------------------------

| Transcript Workspace       | AI Intelligence   |
|                            | Panel             |
|                            |                   |
|  Timeline                  | Summary           |
|  Segments                  | Decisions         |
|  Timestamps                | Risks             |
|                            | Questions         |
|                            | Confidence        |

--------------------------------------------------
```

The AI panel is implemented as a collapsible right drawer.

Characteristics:

* Default closed state
* Opens without leaving the page
* Adjustable width
* Persistent during transcript navigation
* Smooth animation

---

## Mobile Layout

On smaller screens, the AI panel becomes a full-screen overlay.

Mobile experience:

```
Meeting Transcript

        |
        ↓

[View AI Insights]

        |
        ↓

AI Intelligence Screen
```

Requirements:

* No horizontal scrolling
* Touch-friendly controls
* Easy return to transcript

---

# 3. Visual Design System

The AI panel must follow the EchoTask dashboard design language established in Unit 2.

## Design Rules

Use:

* Neutral backgrounds
* Rounded cards
* Soft borders
* Consistent spacing
* Blue primary accent
* Clear typography hierarchy
* Minimal visual noise

---

## Insight Card Design

Every AI insight is displayed using a reusable card.

Example:

```
--------------------------------

Decision

The team approved the migration plan.

Confidence

████████░░ 82%

Source:
02:34 Transcript Segment

--------------------------------
```

Each card contains:

* Insight type
* Content
* Confidence score
* Confidence label
* Transcript reference
* Timestamp

---

# 4. AI Insight Categories

The panel displays the following categories.

## Summary

Purpose:

Provide a high-level explanation of the meeting.

Example:

```
Summary

The team discussed deployment
challenges and agreed on a migration
timeline.
```

---

## Decisions

Purpose:

Display confirmed outcomes.

Example:

```
Decision

Deploy the new server architecture
before Friday.

Confidence:
91%
```

---

## Risks

Purpose:

Highlight possible problems.

Example:

```
Risk

Database migration may cause downtime.

Confidence:
78%
```

---

## Questions

Purpose:

Display unresolved discussion points.

Example:

```
Question

Who will handle server monitoring?

Confidence:
85%
```

---

# 5. Confidence Visualization

Every AI-generated item must display confidence.

Confidence is represented using:

* Percentage score
* Visual progress indicator
* Human-readable label

Example:

```
Confidence

████████░░

82%

High Confidence
```

Confidence levels:

| Score    | Label             |
| -------- | ----------------- |
| 80-100   | High Confidence   |
| 50-79    | Medium Confidence |
| Below 50 | Low Confidence    |

---

# Implementation

# 1. Backend AI Insight API

Unit 9 consumes AI output generated in Unit 8.

No AI generation occurs in this unit.

The backend exposes read-only insight endpoints.

---

## API Endpoints

Create:

```
GET /api/v1/meetings/{meeting_id}/insights/
```

Returns:

```json
{
  "summary": {
    "content": "...",
    "confidence": 0.91
  },

  "decisions": [
    {
      "id": 1,
      "content": "...",
      "confidence": 0.86,
      "transcript_segment": 24
    }
  ],

  "risks": [],

  "questions": []
}
```

---

# 2. Unified AIInsight Model

Introduce a unified structure for AI-generated information.

Model:

```
AIInsight
```

Fields:

```
id

meeting

type

content

confidence_score

transcript_segment

created_at

updated_at
```

---

## Insight Types

Allowed values:

```
SUMMARY

DECISION

RISK

QUESTION

TASK
```

TASK is included for future compatibility with Unit 10.

---

# 3. Transcript Linking

Every AI insight should maintain a reference to the source transcript segment.

Relationship:

```
AIInsight

      |
      ↓

TranscriptSegment
```

Example:

```
Risk:

"Migration may fail"

Source:

Transcript Segment #43

Timestamp:

12:34
```

When clicked:

```
AI Insight

        ↓

Transcript Viewer

        ↓

Scroll to segment

        ↓

Highlight text
```

---

# 4. Frontend Component Architecture

Create:

```
frontend/

components/

 meetings/

    ai/

        AIInsightPanel.tsx

        InsightDrawer.tsx

        InsightCard.tsx

        InsightCategory.tsx

        ConfidenceIndicator.tsx

        TranscriptReference.tsx

        AIProcessingState.tsx
```

---

## Component Responsibilities

### AIInsightPanel.tsx

Responsible for:

* panel layout
* category switching
* loading states

---

### InsightDrawer.tsx

Responsible for:

* opening/closing animation
* responsive behavior
* desktop/mobile rendering

---

### InsightCard.tsx

Responsible for:

* displaying individual insights
* confidence visualization
* transcript references

---

### ConfidenceIndicator.tsx

Responsible for:

* progress bar
* confidence label
* score formatting

---

### TranscriptReference.tsx

Responsible for:

* timestamp display
* navigation trigger

---

# 5. Meeting Details Integration

Update:

```
MeetingDetailsPage
```

Add:

```
Transcript Area

+

AI Intelligence Button

+

AI Drawer
```

New layout:

```
Meeting Header

        ↓

Transcript Viewer

        ↓

AI Intelligence Trigger

        ↓

AI Drawer
```

---

# 6. AI Processing States

The panel must support:

## Not Started

```
AI Analysis

Waiting for processing...
```

---

## Processing

```
AI Analysis

Generating insights...

⚙
```

---

## Completed

```
AI Analysis

✓ Ready

Summary
Decisions
Risks
Questions
```

---

## Failed

```
AI Analysis

Unable to generate insights.

Retry later.
```

---

# 7. Frontend Data Fetching

Use existing frontend data management patterns.

Recommended:

TanStack Query.

Query:

```
meetingInsightsQuery
```

Behavior:

* Fetch when panel opens
* Cache results
* Refresh after processing completion
* Handle loading and errors

---

# 8. Animations

Use Framer Motion.

Required animations:

Panel opening:

```
slide from right
```

Insight cards:

```
fade + slight movement
```

State changes:

```
smooth transition
```

Animations should remain subtle and professional.

---

# 9. Permissions

The AI panel follows meeting permissions.

Rules:

* Users can only view insights for meetings they can access.
* AI data is never public.
* Frontend does not enforce security.
* Backend validates permissions.

---

**Part 2 will continue with Dependencies, Dependency File Updates, Verification Checklist, Architectural Updates, Documentation Updates, and Completion Criteria.**
