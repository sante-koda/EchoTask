# Unit 7 — Transcript Viewer + Timeline UI

Read `context/AGENTS.md` before starting

## Verification Checklist

The unit is considered functional only when the transcript viewing experience works end-to-end with the transcription pipeline created in Unit 6.

---

# Frontend Verification

## Transcript Loading

Verify:

- Meeting with completed transcription loads successfully
- Transcript metadata displays correctly
- Transcript segments appear in chronological order
- Loading states render correctly
- Empty transcript states render correctly

Expected:

```
Meeting

↓

Transcript Available

↓

Transcript Viewer Loads

↓

Segments Display
```

---

## Timeline Rendering

Verify:

- All transcript segments are displayed
- Segments maintain correct ordering
- Timestamps display correctly
- Long transcripts remain performant
- Scrolling works smoothly

Test with:

- Short meetings
- Medium meetings
- Long meetings

---

## Audio Player Verification

Verify:

- Audio loads correctly
- Play button works
- Pause button works
- Current time updates
- Duration displays correctly
- Seeking works correctly
- Audio errors are handled

---

## Timestamp Navigation

Verify:

Clicking:

```
00:05:30
```

results in:

```
Audio jumps to 05:30

↓

Correct segment becomes active

↓

Transcript scrolls into view
```

---

## Audio Synchronization

Verify:

During playback:

- Current segment is highlighted
- Highlight changes automatically
- Transcript scroll follows playback
- Only one segment is active at a time

Test:

```
Audio Playing

↓

Playback Time Changes

↓

Matching Segment Found

↓

UI Updates
```

---

## Search Verification

Verify:

Search functionality supports:

- Text search
- Case-insensitive matching
- Multiple matches
- Highlighting
- Next result navigation
- Previous result navigation
- Clearing search

Example:

Searching:

```
budget
```

should highlight:

```
Budget discussion

budget approval

BUDGET review
```

---

## Responsive Design Verification

Verify layouts on:

Desktop:

- Transcript readable
- Audio player positioned correctly
- Timeline comfortable to navigate

Tablet:

- Components resize correctly
- Search remains accessible

Mobile:

- Full-width transcript
- Audio controls remain usable
- Timestamp buttons remain clickable

---

# Backend Verification

Although this unit is frontend-focused, verify integration with Unit 6 APIs.

Confirm:

```
GET /api/v1/meetings/{id}/transcript/          → Transcript metadata endpoint
GET /api/v1/meetings/{id}/transcript/segments/  → Ordered segments endpoint
GET /api/v1/meetings/{id}/processing-status/    → Processing status endpoint
```

Return:

- Correct transcript
- Correct segment ordering
- Correct permissions
- Correct metadata
- Correct processing state

---

# Permission Verification

Test:

## Authorized User

Expected:

```
Transcript Visible
```

---

## Unauthorized User

Expected:

```
403 Forbidden
```

---

## Missing Transcript

Expected:

```
Transcript Not Available
```

---

# Performance Verification

Test:

- Large transcripts
- Many transcript segments
- Long meeting recordings

Verify:

- UI remains responsive
- Search remains fast
- Scrolling remains smooth
- Audio synchronization remains accurate

---

# Accessibility Verification

Verify:

- Keyboard navigation works
- Buttons have accessible labels
- Timestamp controls are focusable
- Screen readers can identify transcript content
- Color contrast remains acceptable

---

# Integration Verification

Confirm the complete workflow:

```
Audio Upload

(Unit 5)

↓

Whisper Processing

(Unit 6)

↓

Transcript Storage

(Unit 6)

↓

Transcript Viewer

(Unit 7)

↓

Audio Navigation
```

The user should be able to move from uploaded audio to readable synchronized transcript without manual intervention.

---

# Architectural Updates

The following decisions become permanent EchoTask architecture rules.

---

# Transcript User Interface Architecture

The transcript is now treated as an interactive meeting navigation system rather than a static document.

The official architecture becomes:

```
Meeting

↓

Audio Recording

↓

Transcript

↓

Transcript Segments

↓

Timeline Viewer

↓

Audio Synchronization

↓

User Navigation
```

---

# Transcript Segment Responsibility

Transcript segments become the primary unit of transcript interaction.

Each segment represents:

- A timestamp range
- A piece of spoken content
- A navigation target
- A future AI reference point

Future features must reference transcript segments rather than raw transcript text.

Examples:

Future AI task:

```
Task

↓

TranscriptSegment ID

↓

Timestamp

↓

Audio Location
```

---

# Audio Synchronization Rule

The frontend owns synchronization logic.

The backend provides:

- Transcript segments
- Timestamp data
- Audio metadata

The frontend handles:

- Playback tracking
- Segment highlighting
- Scrolling
- Navigation

---

# Transcript Editing Rule

Transcripts remain read-only.

No user editing is introduced.

Future transcript editing must introduce:

- Versioning
- Audit history
- Change tracking

It must not modify existing transcript records directly.

---

# Search Architecture Rule

Unit 7 introduces local transcript search only.

Current:

```
Frontend Search

↓

Loaded Transcript Segments
```

Future:

```
Semantic Search

↓

Backend Index

↓

Embeddings

↓

Vector Database
```

Future search capabilities must extend this system.

---

# Component Architecture Rule

Transcript components must remain isolated.

Official structure:

```
components/

    transcript/

        viewer

        timeline

        segments

        search

        audio controls
```

Future transcript features should extend this module.

---

# Future Compatibility

This architecture supports future units:

## Speaker Diarization

Current:

```
Unknown Speaker
```

Future:

```
John

Sarah

Michael
```

The UI already supports this replacement.

---

## AI Highlighting

Future examples:

Tasks:

```
Highlighted transcript segment
```

Decisions:

```
Highlighted transcript segment
```

Risks:

```
Highlighted transcript segment
```

---

## Transcript Comments

Future:

```
Segment

↓

Comment Thread
```

---

## Semantic Search

Future:

```
User Query

↓

Transcript Embeddings

↓

Relevant Segment

↓

Timestamp Jump
```

---

## Transcript Editing

Future:

```
Original Transcript

↓

Edited Version

↓

Audit History
```

---

# Documentation Updates

The following documentation must be updated before Unit 7 is considered complete.

---

# architecture.md

Update:

## Storage Model

Clarify that transcript segments are the primary frontend interaction unit.

Add:

```
Transcript

↓

TranscriptSegment

↓

Timeline UI

↓

Audio Synchronization
```

---

## System Flow

Update:

Current:

```
Audio

↓

Transcription

↓

AI Understanding
```

Expand:

```
Audio

↓

Transcription

↓

Transcript Storage

↓

Transcript Timeline Viewer

↓

AI Understanding

↓

Structured Outputs
```

---

## Frontend Responsibilities

Add:

Frontend responsibilities include:

- transcript rendering
- timestamp navigation
- audio synchronization
- transcript search
- playback interaction

---

# database-design.md

Update:

TranscriptSegment documentation.

Add:

Transcript segments support:

- UI navigation
- audio synchronization
- future AI traceability
- search references

---

# ai-pipeline.md

Update:

Document that AI extraction will consume transcript segments.

Example:

```
TranscriptSegment

↓

Gemini Analysis

↓

Task Extraction

↓

Decision Extraction
```

---

# code-standards.md

Add:

## Frontend Component Rules

Rules:

- Transcript UI components remain modular
- Audio state must not be duplicated
- API communication occurs through existing data hooks
- Components must remain reusable

---

## State Management Rules

Add:

- Playback state belongs to transcript container
- Child components receive state through props
- Avoid duplicated synchronization logic

---

# ui-context.md

Update:

Add transcript UI standards:

- Timeline layout
- Segment cards
- Timestamp styling
- Active playback states
- Search highlighting behavior

---

# api-specification.md

When available:

Document existing transcript endpoints:

```
GET /api/v1/meetings/{id}/transcript/

GET /api/v1/meetings/{id}/transcript/segments/
```

Document:

- Response structure
- Segment ordering
- Metadata fields

---

# testing-specification.md

Add tests for:

- Transcript rendering
- Timestamp navigation
- Audio synchronization
- Search highlighting
- Permission handling
- Responsive layouts
- Empty transcript states

---

# CHANGELOG.md

Add:

```
Added transcript timeline viewer.

Added synchronized audio playback.

Added transcript navigation.

Added client-side transcript search.
```

---

# Completion Criteria

Unit 7 is complete only when:

- Users can view completed transcripts
- Transcript segments render correctly
- Audio playback works
- Timestamp navigation works
- Audio and transcript remain synchronized
- Active segments highlight during playback
- Search functionality works
- Responsive layouts are verified
- Permissions are enforced
- No transcript editing exists
- Frontend dependency files are updated
- Architecture documentation is synchronized
- Database documentation is synchronized
- UI documentation is synchronized
- All verification checks pass

The completion of Unit 7 creates the user-facing transcript foundation required for all future EchoTask intelligence features.