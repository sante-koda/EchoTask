export type UploadStatus = "none" | "pending" | "uploaded" | "failed";

export type ProcessingStatus =
  | "none"
  | "uploaded"
  | "queued"
  | "transcribing"
  | "transcription_submitted"
  | "transcription_processing"
  | "transcribed"
  | "ai_pending"
  | "analyzing"
  | "validating"
  | "insights_ready"
  | "completed"
  | "failed";

export type AIProcessingStatus =
  | "transcribed"
  | "ai_pending"
  | "analyzing"
  | "validating"
  | "insights_ready"
  | "failed";

export interface Transcript {
  id: string;
  meeting: string;
  status: "queued" | "transcribing" | "completed" | "failed";
  language: string;
  detected_language_probability: number | null;
  whisper_model: string;
  transcription_version: number;
  duration_seconds: number | null;
  processing_started_at: string | null;
  processing_completed_at: string | null;
  processing_duration_seconds: number | null;
  average_confidence: number | null;
  created_at: string;
  updated_at: string;
}

export interface TranscriptSegment {
  id: string;
  transcript: string;
  segment_index: number;
  start_time: number;
  end_time: number;
  text: string;
  speaker_label: string;
  confidence: number | null;
  created_at: string;
}

export function transcriptionAvailable(status: ProcessingStatus): boolean {
  return ["transcribed", "ai_pending", "analyzing", "validating", "insights_ready", "completed", "failed"].includes(status);
}

export function aiProcessingActive(status: ProcessingStatus): boolean {
  return ["ai_pending", "analyzing", "validating"].includes(status);
}

export function insightsAvailable(status: ProcessingStatus): boolean {
  return status === "insights_ready" || status === "completed";
}

export interface MeetingInsight {
  id: string;
  meeting: string;
  summary: string;
  processing_status: AIProcessingStatus;
  model_used: string;
  prompt_version: string;
  processing_started_at: string | null;
  processing_completed_at: string | null;
  processing_duration: number | null;
  error_message: string;
  retry_count: number;
  failure_timestamp: string | null;
  created_at: string;
}

export interface ExtractedTask {
  id: string;
  meeting: string;
  transcript_segment: string | null;
  title: string;
  description: string;
  owner: string;
  assignee_email: string;
  deadline: string;
  confidence: number;
  status: "draft" | "approved" | "rejected";
  email_status: "pending" | "sent" | "failed";
  created_at: string;
}

export interface Decision {
  id: string;
  meeting: string;
  transcript_segment: string | null;
  content: string;
  confidence: number;
  status: "draft" | "approved" | "rejected";
  created_at: string;
  segment_start_time?: number | null;
  segment_text?: string | null;
}

export interface Risk {
  id: string;
  meeting: string;
  transcript_segment: string | null;
  description: string;
  confidence: number;
  status: "draft" | "approved" | "rejected";
  created_at: string;
  segment_start_time?: number | null;
  segment_text?: string | null;
}

export interface Question {
  id: string;
  meeting: string;
  transcript_segment: string | null;
  content: string;
  confidence: number;
  status: "draft" | "approved" | "rejected";
  created_at: string;
  segment_start_time?: number | null;
  segment_text?: string | null;
}

export interface FollowUp {
  id: string;
  meeting: string;
  transcript_segment: string | null;
  content: string;
  confidence: number;
  status: "draft" | "approved" | "rejected";
  created_at: string;
  segment_start_time?: number | null;
  segment_text?: string | null;
}

export interface MeetingInsightsData {
  insight: MeetingInsight;
  tasks: ExtractedTask[];
  decisions: Decision[];
  risks: Risk[];
  questions: Question[];
  follow_ups: FollowUp[];
}

export interface AIStatusData {
  processing_status: AIProcessingStatus | null;
  model_used: string;
  prompt_version: string;
  processing_started_at: string | null;
  processing_completed_at: string | null;
  processing_duration: number | null;
  error_message: string;
  retry_count: number;
}

export interface Meeting {
  id: string;
  title: string;
  description: string;
  meeting_type: "instant" | "scheduled" | "imported";
  status: "draft" | "scheduled" | "recording" | "processing" | "completed" | "archived";
  created_by: string;
  owner_name: string;
  scheduled_start: string | null;
  scheduled_end: string | null;
  actual_start: string | null;
  actual_end: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
  original_filename: string;
  storage_path: string;
  mime_type: string;
  file_size: number | null;
  duration_seconds: number | null;
  upload_status: UploadStatus;
  processing_status: ProcessingStatus;
  uploaded_at: string | null;
  processing_started_at: string | null;
  processing_completed_at: string | null;
  processing_error: string;
  last_processing_stage: ProcessingStatus | "";
}

export interface PaginatedData<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface CreateMeetingRequest {
  title: string;
  description?: string;
  meeting_type: "instant" | "scheduled" | "imported";
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  timezone?: string;
}

export interface IntelligenceSummary {
  content: string;
}

export interface IntelligenceItem {
  text: string;
  confidence: number;
  timestamp?: string | null;
  transcript_segment_id?: string | null;
}

export interface IntelligenceData {
  summary: IntelligenceSummary;
  decisions: IntelligenceItem[];
  risks: IntelligenceItem[];
  questions: IntelligenceItem[];
}

export interface UpdateMeetingRequest {
  title?: string;
  description?: string;
  meeting_type?: "instant" | "scheduled" | "imported";
  status?: "draft" | "scheduled" | "recording" | "processing" | "completed" | "archived";
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  timezone?: string;
}
