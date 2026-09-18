import type { Meeting } from "@/types/meeting"
import type { Task } from "@/types/task"

// Meeting status configuration
export const meetingStatusConfig: Record<
  Meeting["status"],
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  draft: {
    label: "Draft",
    color: "text-text-secondary",
    bgColor: "bg-surface-2",
    borderColor: "border-border-primary",
  },
  scheduled: {
    label: "Scheduled",
    color: "text-info",
    bgColor: "bg-info-soft",
    borderColor: "border-info/20",
  },
  recording: {
    label: "Recording",
    color: "text-error",
    bgColor: "bg-error-soft",
    borderColor: "border-error/20",
  },
  processing: {
    label: "Processing",
    color: "text-warning",
    bgColor: "bg-warning-soft",
    borderColor: "border-warning/20",
  },
  completed: {
    label: "Completed",
    color: "text-success",
    bgColor: "bg-success-soft",
    borderColor: "border-success/20",
  },
  archived: {
    label: "Archived",
    color: "text-text-muted",
    bgColor: "bg-surface-2",
    borderColor: "border-border-primary",
  },
}

// Processing status configuration
export const processingStatusConfig: Record<
  string,
  { label: string; color: string; bgColor: string }
> = {
  none: { label: "Not started", color: "text-text-muted", bgColor: "bg-surface-2" },
  uploaded: { label: "Uploaded", color: "text-text-secondary", bgColor: "bg-surface-2" },
  queued: { label: "Queued", color: "text-info", bgColor: "bg-info-soft" },
  transcribing: { label: "Transcribing", color: "text-warning", bgColor: "bg-warning-soft" },
  transcription_submitted: { label: "Transcribing", color: "text-warning", bgColor: "bg-warning-soft" },
  transcription_processing: { label: "Transcribing", color: "text-warning", bgColor: "bg-warning-soft" },
  transcribed: { label: "Transcribed", color: "text-success", bgColor: "bg-success-soft" },
  ai_pending: { label: "AI Pending", color: "text-info", bgColor: "bg-info-soft" },
  analyzing: { label: "Analyzing", color: "text-warning", bgColor: "bg-warning-soft" },
  validating: { label: "Validating", color: "text-warning", bgColor: "bg-warning-soft" },
  insights_ready: { label: "Insights Ready", color: "text-success", bgColor: "bg-success-soft" },
  completed: { label: "Completed", color: "text-success", bgColor: "bg-success-soft" },
  failed: { label: "Failed", color: "text-error", bgColor: "bg-error-soft" },
}

// Task status configuration
export const taskStatusConfig: Record<
  Task["status"],
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  TODO: {
    label: "To Do",
    color: "text-text-secondary",
    bgColor: "bg-surface-2",
    borderColor: "border-border-primary",
  },
  IN_PROGRESS: {
    label: "In Progress",
    color: "text-info",
    bgColor: "bg-info-soft",
    borderColor: "border-info/20",
  },
  DONE: {
    label: "Done",
    color: "text-success",
    bgColor: "bg-success-soft",
    borderColor: "border-success/20",
  },
  BLOCKED: {
    label: "Blocked",
    color: "text-error",
    bgColor: "bg-error-soft",
    borderColor: "border-error/20",
  },
}

// Insight type configuration
export const insightTypeConfig: Record<
  string,
  { label: string; color: string; bgColor: string }
> = {
  task: { label: "Task", color: "text-info", bgColor: "bg-info-soft" },
  decision: { label: "Decision", color: "text-success", bgColor: "bg-success-soft" },
  risk: { label: "Risk", color: "text-error", bgColor: "bg-error-soft" },
  question: { label: "Question", color: "text-warning", bgColor: "bg-warning-soft" },
  follow_up: { label: "Follow-up", color: "text-accent-primary", bgColor: "bg-accent-soft" },
}

// Utility function to get status config with fallback
export function getMeetingStatus(status: Meeting["status"]) {
  return meetingStatusConfig[status] || meetingStatusConfig.draft
}

export function getProcessingStatus(status: string | null) {
  if (!status) return processingStatusConfig.none
  return processingStatusConfig[status] || processingStatusConfig.none
}

export function getTaskStatus(status: Task["status"]) {
  return taskStatusConfig[status] || taskStatusConfig.TODO
}

export function getInsightType(type: string) {
  return insightTypeConfig[type] || insightTypeConfig.task
}
