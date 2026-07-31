import api from "@/lib/api";
import type { ApiResponse } from "@/types/api";
import type { ConnectResponse, ExternalMeeting, ImportResponse, Integration } from "@/types/integration";

export async function getIntegrations(): Promise<Integration[]> {
  const res = await api.get<ApiResponse<Integration[]>>("/api/v1/integrations/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch integrations");
  }
  return res.data.data;
}

export async function getGoogleConnectUrl(): Promise<string> {
  const res = await api.get<ApiResponse<ConnectResponse>>("/api/v1/integrations/google/connect/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to get connect URL");
  }
  return res.data.data.auth_url;
}

export async function disconnectGoogle(): Promise<void> {
  const res = await api.post<ApiResponse<{ provider: string; connected: boolean }>>("/api/v1/integrations/google/disconnect/");
  if (!res.data.success) {
    throw new Error("Failed to disconnect Google");
  }
}

export async function triggerCalendarSync(): Promise<void> {
  const res = await api.post<ApiResponse<{ status: string }>>("/api/v1/integrations/google/calendar/sync/");
  if (!res.data.success) {
    throw new Error("Failed to trigger calendar sync");
  }
}

export async function getCalendarEvents(): Promise<ExternalMeeting[]> {
  const res = await api.get<ApiResponse<ExternalMeeting[]>>("/api/v1/integrations/google/calendar/events/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch calendar events");
  }
  return res.data.data;
}

export async function getGoogleMeetings(): Promise<ExternalMeeting[]> {
  const res = await api.get<ApiResponse<ExternalMeeting[]>>("/api/v1/integrations/google/meetings/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch Google Meet meetings");
  }
  return res.data.data;
}

export async function importGoogleMeeting(id: string): Promise<ImportResponse> {
  const res = await api.post<ApiResponse<ImportResponse>>(`/api/v1/integrations/google/meetings/${id}/import/`);
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to import meeting");
  }
  return res.data.data;
}
