import api from "@/lib/api";
import type { ApiResponse } from "@/types/api";
import type {
  AIPreference,
  MeetingPreference,
  NotificationPreference,
  SettingsData,
  UserPreference,
} from "@/types/settings";

export async function getSettings(): Promise<SettingsData> {
  const res = await api.get<ApiResponse<SettingsData>>("/api/v1/settings/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch settings");
  }
  return res.data.data;
}

export async function updateProfile(data: Partial<SettingsData["profile"]>): Promise<SettingsData> {
  const res = await api.patch<ApiResponse<SettingsData>>("/api/v1/settings/", { profile: data });
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to update profile");
  }
  return res.data.data;
}

export async function updateAppearance(data: Partial<UserPreference>): Promise<SettingsData> {
  const res = await api.patch<ApiResponse<SettingsData>>("/api/v1/settings/", { appearance: data });
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to update appearance");
  }
  return res.data.data;
}

export async function updateNotifications(data: Partial<NotificationPreference>): Promise<NotificationPreference> {
  const res = await api.patch<ApiResponse<NotificationPreference>>("/api/v1/settings/notifications/", data);
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to update notification preferences");
  }
  return res.data.data;
}

export async function updateMeetingPreferences(data: Partial<MeetingPreference>): Promise<MeetingPreference> {
  const res = await api.patch<ApiResponse<MeetingPreference>>("/api/v1/settings/meetings/", data);
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to update meeting preferences");
  }
  return res.data.data;
}

export async function updateAIPreferences(data: Partial<AIPreference>): Promise<AIPreference> {
  const res = await api.patch<ApiResponse<AIPreference>>("/api/v1/settings/ai/", data);
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to update AI preferences");
  }
  return res.data.data;
}
