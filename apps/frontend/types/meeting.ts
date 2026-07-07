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
