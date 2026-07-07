export type UploadStatus = "none" | "pending" | "uploaded" | "failed";

export type ProcessingStatus =
  | "none"
  | "uploaded"
  | "queued"
  | "transcribing"
  | "analyzing"
  | "completed"
  | "failed";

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

export interface UpdateMeetingRequest {
  title?: string;
  description?: string;
  meeting_type?: "instant" | "scheduled" | "imported";
  status?: "draft" | "scheduled" | "recording" | "processing" | "completed" | "archived";
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  timezone?: string;
}
