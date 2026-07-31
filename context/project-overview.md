# Project Overview — EchoTask

## 1. Application Overview

EchoTask is a meeting-centric AI system that records, transcribes, and analyzes meetings to automatically generate structured outputs such as tasks, decisions, risks, deadlines, and follow-ups. It converts unstructured spoken conversation into actionable, machine-readable workflow data, enabling teams to move directly from discussion to execution without manual note-taking or task creation.

---

## 2. Goals

1. Automatically convert meeting audio into accurate transcripts using speech-to-text processing.
2. Extract structured meeting intelligence including tasks, decisions, risks, and questions.
3. Assign ownership and deadlines to all detected action items.
4. Maintain a searchable history of all meetings and derived outputs.
5. Ensure every task is traceable back to a specific point in a transcript.
6. Reduce or eliminate manual creation of post-meeting tasks.
7. Provide real-time and post-meeting summaries of discussions.
8. Create a persistent organizational memory of all meeting activity.

---

## 3. Core User Flow

1. **User creates or joins a meeting session**
   - Either scheduled or instant meeting

2. **Meeting audio is recorded**
   - System captures live audio stream or uploaded file

3. **Audio is processed**
   - Audio is normalized (converted to 16kHz mono PCM WAV)
   - Speech-to-text transcription is generated via AssemblyAI API (with automatic local Whisper fallback on failure)
   - Speaker segmentation is applied (if available)

4. **AI analysis pipeline runs**
   - Transcript is analyzed for:
     - tasks
     - decisions
     - risks
     - questions
     - deadlines
     - follow-ups

5. **Structured meeting output is generated**
   - Meeting summary is created
   - Action items are extracted and normalized
   - Responsibilities are assigned

6. **Tasks are stored and linked**
   - Each task is linked to:
     - meeting ID
     - transcript segment
     - assigned user
     - deadline

7. **Users review outputs**
   - Users can approve, edit, or reject AI-generated items

8. **Notifications are triggered**
   - Assigned users receive task notifications and reminders

9. **Meeting is archived**
   - Full transcript + structured intelligence stored for retrieval

---

## 4. Features

### 4.1 Meeting Capture
- Live meeting recording
- Audio/video file upload
- Meeting session creation
- Participant tracking

### 4.2 Transcription & Processing
- Speech-to-text conversion
- Speaker diarization (optional)
- Timestamped transcript generation
- Noise filtering and cleanup

### 4.3 AI Meeting Intelligence
- Action item extraction
- Decision detection
- Risk identification
- Question tracking
- Deadline extraction
- Meeting summarization
- Confidence scoring per extracted item

### 4.4 Task System
- Auto-generated tasks from meetings
- Task ownership assignment
- Deadline management
- Task status tracking (open / in progress / completed)
- Transcript-linked traceability

### 4.5 Notifications
- Task assignment notifications
- Deadline reminders
- Meeting summary delivery
- Follow-up alerts

### 4.6 Search & History
- Full-text search across meetings
- Filter by date, participant, or keyword
- Retrieve tasks from past meetings
- View summaries and transcripts

### 4.7 User Management
- Authentication system (login/logout)
- Role-based access control (admin, member)
- Meeting participation permissions

---

## 5. In-Scope

- Meeting recording and audio ingestion
- AI transcription pipeline
- Meeting intelligence extraction system
- Task generation and assignment system
- Meeting summaries and structured outputs
- Notification system (email and in-app)
- Meeting history storage and retrieval
- User authentication and authorization
- Dashboard for meetings and tasks
- Transcript-to-task traceability system

---

## 6. Out-of-Scope

- Project management hierarchy (no projects or sprints)
- Kanban boards as a primary workflow system
- CRM functionality (sales pipelines, leads)
- Financial tracking or billing systems
- HR or employee performance management
- Messaging/chat application
- Real-time collaborative document editing
- Full calendar replacement (integration only)

---

## 7. Success Criteria

1. At least 90% of meeting action items are correctly extracted by the AI system.
2. Every generated task is linked to a specific transcript timestamp.
3. >80% of post-meeting tasks are created automatically without manual input.
4. Meeting summaries are generated within 2–5 minutes after meeting completion.
5. Users can retrieve key meeting decisions in under 10 seconds via search.
6. Task assignment accuracy (user + deadline extraction) is highly reliable in normal meetings.
7. System processes both live and uploaded meetings without manual intervention.
8. All meetings, tasks, and decisions are consistently searchable and traceable.