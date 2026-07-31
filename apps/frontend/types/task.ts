export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "BLOCKED";

export interface Task {
  id: string;
  meeting: string;
  meeting_title: string;
  transcript_segment: string;
  title: string;
  description: string;
  assigned_user: string | null;
  assigned_user_name: string | null;
  deadline: string | null;
  status: TaskStatus;
  confidence_score: number;
  created_at: string;
  updated_at?: string;
}

export interface TaskSource {
  transcript_segment_id: string;
  timestamp: number;
  text: string;
  speaker_label: string;
}

export interface TaskActivity {
  id: string;
  task: string;
  action: string;
  old_value: string | null;
  new_value: string | null;
  performed_by: string;
  performed_by_name: string;
  created_at: string;
}
