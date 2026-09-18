# EchoTask

Meeting-centric AI system that records, transcribes, and analyzes meetings to generate structured tasks, decisions, risks, and follow-ups.

## Language

**Meeting**:
A recorded session (instant, scheduled, or imported) that serves as the primary source of truth for all downstream data.
_Avoid_: Session, call, conference

**Transcript**:
The full text output of a meeting's audio, segmented by timestamp and optionally by speaker.
_Avoid_: TranscriptRecord, transcription output

**TranscriptSegment**:
A single timestamped chunk of a transcript, the primary unit for UI navigation, audio synchronization, and AI traceability.
_Aavoid_: TranscriptLine, TranscriptEntry

**MeetingInsight**:
AI-generated structured understanding of a meeting, including summary, decisions, risks, questions, and follow-ups.
_Avoid_: MeetingAnalysis, AINote

**ExtractedTask**:
An actionable item automatically generated from meeting transcript by AI, pending approval before becoming a Task.
_Avoid_: AITask, DraftTask

**Task**:
A confirmed actionable item linked to a meeting and transcript segment. Tasks are the execution unit of the system.
_Avoid_: ActionItem, WorkItem

**ProcessingStatus**:
The current state of a meeting's audio-to-insights pipeline (none → uploaded → queued → transcribing → transcribed → ai_pending → analyzing → completed → failed).
_Aavoid_: PipelineStatus, PipelineState

**TranscriptionManager**:
Orchestrator that attempts AssemblyAI transcription first, then falls back to local Whisper on failure.
_Avoid_: TranscriptionService, STTManager

**InsightManager**:
Orchestrator that tries AI providers in priority order (Groq → Gemini → Ollama), validates responses, and handles chunking for large transcripts.
_Aavoid_: AIManager, InsightService

**ConnectedAccount**:
An OAuth 2.0 token store for external provider integrations (currently Google only). Tokens are never exposed via API.
_Avoid_: OAuthToken, ExternalAccount

**ExternalMeeting**:
A meeting synced from an external provider (Google Calendar/Meet) that can be imported into EchoTask.
_Avoid_: CalendarEvent, ImportedMeeting

**UserPreference**:
Per-user settings for theme, language, timezone, interface density, and animations.
_Aavoid_: UserSettings, AppearanceSettings

**Preference (general)**:
When discussing user settings in general, use the specific type: UserPreference, NotificationPreference, MeetingPreference, or AIPreference.
_Aavoid_: Settings, Config
