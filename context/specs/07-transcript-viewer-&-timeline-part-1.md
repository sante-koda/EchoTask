# Unit 7 — Transcript Viewer + Timeline UI

Read `context/AGENTS.md` before starting

## Goal

Implement a modern, interactive transcript viewing experience that allows authenticated users to read, search, and navigate meeting transcripts generated in Unit 6. The transcript viewer must synchronize with meeting audio playback, present transcript segments in a timeline layout, and provide a scalable foundation for future AI highlighting, speaker diarization, transcript editing, and semantic search.

---

# Design

## User Experience

Following successful transcription in Unit 6, users should be able to open a meeting and immediately view its transcript without leaving the Meeting Details page.

The transcript becomes one of the primary interfaces within EchoTask, allowing users to review conversations while navigating the associated audio recording.

The transcript should feel responsive, organized, and interactive rather than appearing as a static block of text.

The user experience follows this flow:

```
Meeting Completed

↓

Transcript Available

↓

Transcript Loaded

↓

Audio Available

↓

User Reads Transcript

↓

User Navigates Timeline

↓

User Clicks Timestamp

↓

Audio Jumps To Segment

↓

Active Segment Highlighted
```

The transcript remains read-only throughout this unit.

---

## Visual Design

The transcript interface should follow the existing EchoTask dashboard design language.

Characteristics:

- Neutral surfaces
- Rounded cards
- Consistent spacing
- Soft shadows
- Blue accent color
- Responsive layout
- Accessible typography

The transcript should occupy the majority of the Meeting Details page while remaining visually separated from meeting metadata.

---

## Meeting Details Layout

The page should contain:

```
Meeting Header

Meeting Metadata

Processing Status

Transcript Statistics

Audio Player

Transcript Search

Transcript Timeline
```

The transcript timeline becomes the primary content area.

---

## Transcript Timeline

Each transcript segment is rendered independently.

Example:

```
────────────────────────────────────────

00:00:05

Speaker

Welcome everyone to today's meeting.

────────────────────────────────────────

00:00:13

Speaker

Today's objective is to review the project.

────────────────────────────────────────
```

Each segment is individually selectable.

---

## Active Segment Highlighting

While audio plays, the currently spoken transcript segment is highlighted automatically.

Example:

```
█████████████████████████████

00:04:18

Speaker

The deadline will be next Friday.

█████████████████████████████
```

Only one transcript segment should be highlighted at a time.

---

## Audio Synchronization

The transcript and audio player remain synchronized.

When users click:

```
00:05:42
```

the embedded audio player immediately seeks to:

```
05:42
```

Likewise, when playback naturally reaches a transcript timestamp, the matching transcript segment automatically becomes active.

---

## Transcript Search

Include a client-side search component.

Features:

- Search input
- Highlight matching text
- Display total matches
- Navigate previous match
- Navigate next match

Search should operate only on transcript segments already loaded into memory.

No backend search is required in this unit.

---

## Transcript Statistics

Display metadata above the transcript.

Information includes:

- Language
- Meeting duration
- Transcript duration
- Number of transcript segments
- Whisper model
- Generated date
- Processing time
- Processing status

Example:

```
Language

English

Duration

41m 28s

Segments

327

Generated

Today 10:42

Status

Completed
```

---

## Speaker Labels

Speaker diarization is intentionally excluded.

Every segment displays:

```
Speaker
```

or

```
Unknown Speaker
```

Future units will replace placeholders with actual participant names.

---

## Timestamp Formatting

Automatically choose the appropriate format.

Meetings under one hour:

```
MM:SS
```

Example:

```
14:27
```

Meetings one hour or longer:

```
HH:MM:SS
```

Example:

```
01:14:36
```

Timestamp formatting must remain consistent throughout the application.

---

## Mobile Behaviour

On smaller screens:

- Statistics collapse into stacked cards
- Audio player remains fixed above transcript
- Transcript occupies full width
- Search remains visible
- Timestamps remain clickable

The timeline should remain comfortable to scroll on mobile devices.

---

## Accessibility

Transcript UI should support:

- Keyboard navigation
- Screen readers
- Focus indicators
- High contrast
- Accessible labels
- Semantic HTML

Interactive timestamps must be keyboard accessible.

---

# Implementation

## 1. Frontend Architecture

Create a dedicated transcript module.

```
frontend/

components/

    transcript/

        TranscriptViewer.tsx

        TranscriptTimeline.tsx

        TranscriptSegment.tsx

        TranscriptStatistics.tsx

        TranscriptSearch.tsx

        TranscriptToolbar.tsx

        AudioPlayer.tsx

        PlaybackControls.tsx

        Timestamp.tsx

        SearchMatchCounter.tsx

        EmptyTranscript.tsx

        LoadingTranscript.tsx
```

Each component must have a single responsibility.

---

## 2. Transcript Viewer

TranscriptViewer becomes the parent component.

Responsibilities:

- Fetch transcript
- Fetch transcript segments
- Coordinate playback
- Maintain search state
- Maintain active segment
- Coordinate scrolling
- Display loading states
- Display empty states

---

## 3. Transcript Timeline

Responsible for rendering ordered transcript segments.

Rules:

- Chronological ordering
- Virtual scrolling support (future-ready)
- Efficient rendering
- Smooth scrolling

Transcript ordering:

```
segment_index ASC
```

must always be preserved.

---

## 4. Transcript Segment Component

Each transcript segment displays:

- Timestamp
- Speaker placeholder
- Transcript text
- Active state
- Search highlighting

Segment responsibilities:

- Jump audio on click
- Display current playback state
- Support future AI highlighting

Segments remain read-only.

---

## 5. Audio Player

Embed a dedicated audio player within the Meeting Details page.

Capabilities:

- Play
- Pause
- Seek
- Skip forward
- Skip backward
- Current time display
- Total duration display

The audio player uses the original meeting recording uploaded in Unit 5.

---

## 6. Transcript Synchronization

Playback events update transcript state.

Pipeline:

```
Audio Playing

↓

Current Playback Time

↓

Locate Matching Transcript Segment

↓

Highlight Segment

↓

Auto Scroll Into View
```

Synchronization should occur continuously while playback is active.

---

## 7. Timestamp Navigation

Clicking a timestamp:

```
00:08:14
```

must immediately:

```
Seek Audio

↓

Update Playback Position

↓

Highlight Segment

↓

Scroll Into View
```

Timestamp navigation becomes the primary transcript navigation mechanism.

---

## 8. Search Component

Implement client-side searching.

Capabilities:

- Search transcript text
- Highlight matches
- Display result count
- Jump to next result
- Jump to previous result
- Clear search

Search should ignore letter casing.

Example:

Searching:

```
deadline
```

matches:

```
Deadline

deadline

DEADLINE
```

---

## 9. Statistics Component

Display transcript metadata returned from Unit 6.

Fields:

- Language
- Duration
- Segment count
- Generated date
- Whisper model
- Processing duration
- Processing status

No calculations should occur in the frontend.

---

## 10. API Integration

The frontend transcript module uses these endpoints from the transcript views layer:

```
GET /api/v1/meetings/{meeting_id}/transcript/          → Transcript metadata
GET /api/v1/meetings/{meeting_id}/transcript/segments/  → Ordered transcript segments
GET /api/v1/meetings/{meeting_id}/processing-status/    → Current processing state
```

No additional backend endpoints are introduced in this unit.

The frontend performs all navigation and synchronization locally using the data from these three endpoints.

---

## 11. Error Handling

Support:

- Transcript unavailable
- Audio unavailable
- Failed transcript retrieval
- Failed audio loading
- Empty transcript
- Network interruptions

Friendly user messages should always be displayed.

Backend stack traces must never appear.

---

## 12. Security

Require:

- Authentication
- Meeting access permission
- Transcript ownership validation
- Secure API access

Users may only access transcripts belonging to meetings they are authorized to view.

---

# Dependencies

This unit primarily builds on the existing frontend.

Additional package:

```
react-player
```

Purpose:

- Audio playback
- Playback event handling
- Seeking
- Time synchronization

Continue using:

- Next.js 15
- React
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Lucide React
- Framer Motion

---

# Dependency File Updates

## frontend/package.json

Add:

```
react-player
```

No backend dependencies are introduced in this unit.

The existing backend requirements remain unchanged.
