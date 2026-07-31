import api from "@/lib/api";
import type { ApiResponse, PaginatedResults } from "@/types/api";
import type { Notification } from "@/types/notification";

export async function getNotifications(): Promise<Notification[]> {
  const res = await api.get<
    ApiResponse<PaginatedResults<Notification>>
  >("/api/notifications/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch notifications");
  }
  return res.data.data.results;
}

export async function markNotificationRead(
  notificationId: string,
): Promise<Notification> {
  const res = await api.patch<ApiResponse<Notification>>(
    `/api/notifications/${notificationId}/read/`,
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to mark notification as read");
  }
  return res.data.data;
}

export async function markAllNotificationsRead(): Promise<number> {
  const res = await api.patch<ApiResponse<{ updated: number }>>(
    "/api/notifications/read-all/",
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to mark all notifications as read");
  }
  return res.data.data.updated;
}
