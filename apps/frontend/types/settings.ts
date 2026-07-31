export interface UserPreference {
  theme: "light" | "dark" | "system";
  language: string;
  timezone: string;
  interface_density: "comfortable" | "compact";
  animation_enabled: boolean;
}

export interface NotificationPreference {
  email_meeting_completed: boolean;
  email_task_assigned: boolean;
  email_deadline_reminder: boolean;
  email_ai_failure: boolean;
  email_weekly_summary: boolean;
  in_app_updates: boolean;
}

export interface MeetingPreference {
  auto_process_meetings: boolean;
  auto_generate_summary: boolean;
  auto_extract_tasks: boolean;
  detect_decisions: boolean;
  detect_risks: boolean;
  default_language: string;
}

export interface AIPreference {
  summary_style: "professional" | "detailed" | "executive" | "bullet_points";
  processing_mode: "fast" | "balanced" | "detailed";
  task_confidence_threshold: number;
  require_task_confirmation: boolean;
}

export interface Profile {
  first_name: string;
  last_name: string;
  email: string;
  role: "admin" | "member";
}

export interface SettingsData {
  profile: Profile;
  appearance: UserPreference;
  notifications: NotificationPreference;
  meeting_preferences: MeetingPreference;
  ai_preferences: AIPreference;
}
