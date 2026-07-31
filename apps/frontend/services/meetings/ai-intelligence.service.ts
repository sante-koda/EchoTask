import api from "@/lib/api";
import type { ApiResponse } from "@/types/api";
import type { ExtractedTask, MeetingInsightsData } from "@/types/meeting";

export async function getMeetingInsights(meetingId: string): Promise<MeetingInsightsData> {
  const res = await api.get<ApiResponse<MeetingInsightsData>>(
    `/api/meetings/${meetingId}/insights/`,
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch meeting insights");
  }
  return res.data.data;
}

const ITEM_PATHS: Record<string, string> = {
  task: "/api/meetings/tasks",
  decision: "/api/meetings/decisions",
  risk: "/api/meetings/risks",
  question: "/api/meetings/questions",
  follow_up: "/api/meetings/follow-ups",
};

export async function updateExtractedItemStatus(
  type: "task" | "decision" | "risk" | "question" | "follow_up",
  itemId: string,
  data: Record<string, unknown>,
): Promise<void> {
  const path = `${ITEM_PATHS[type]}/${itemId}/`;
  const res = await api.patch<ApiResponse<unknown>>(path, data);
  if (!res.data.success) {
    throw new Error("Failed to update item");
  }
}

export async function getTaskEmailPreview(
  taskId: string,
  params?: Record<string, string>,
): Promise<{ html: string; subject: string; recipient_name: string; recipient_email: string }> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  const res = await api.get<ApiResponse<{ html: string; subject: string; recipient_name: string; recipient_email: string }>>(
    `/api/meetings/tasks/${taskId}/email-preview/${query}`,
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch email preview");
  }
  return res.data.data;
}

export async function sendTaskEmail(
  taskId: string,
  data: { assignee_email: string; assignee_name: string },
): Promise<{ sent: boolean; task: ExtractedTask }> {
  const res = await api.post<ApiResponse<{ sent: boolean; task: ExtractedTask }>>(
    `/api/meetings/tasks/${taskId}/send-email/`,
    data,
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to send email");
  }
  return res.data.data;
}
