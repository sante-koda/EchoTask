import api from "@/lib/api";
import type { ApiResponse, PaginatedResults } from "@/types/api";
import type { Meeting } from "@/types/meeting";

export async function getMeetings(params?: Record<string, string>): Promise<PaginatedResults<Meeting>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  const res = await api.get<ApiResponse<PaginatedResults<Meeting>>>(`/api/meetings/${query}`);
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch meetings");
  }
  return res.data.data;
}

export async function getMeetingDetail(meetingId: string): Promise<Meeting> {
  const res = await api.get<ApiResponse<Meeting>>(`/api/meetings/${meetingId}/`);
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch meeting detail");
  }
  return res.data.data;
}
