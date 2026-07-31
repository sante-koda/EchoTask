import api from "@/lib/api";
import type { ApiResponse, PaginatedResults } from "@/types/api";
import type { Task, TaskActivity, TaskSource } from "@/types/task";

export async function getTasks(): Promise<Task[]> {
  const res = await api.get<ApiResponse<PaginatedResults<Task>>>("/api/tasks/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch tasks");
  }
  return res.data.data.results;
}

export async function getTaskDetail(taskId: string): Promise<Task> {
  const res = await api.get<ApiResponse<Task>>(`/api/tasks/${taskId}/`);
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch task detail");
  }
  return res.data.data;
}

export async function getMeetingTasks(meetingId: string): Promise<Task[]> {
  const res = await api.get<ApiResponse<PaginatedResults<Task>>>(
    `/api/meetings/${meetingId}/tasks/`,
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch meeting tasks");
  }
  return res.data.data.results;
}

export async function updateTaskStatus(
  taskId: string,
  status: string,
): Promise<Task> {
  const res = await api.patch<ApiResponse<Task>>(`/api/tasks/${taskId}/status/`, {
    status,
  });
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to update task status");
  }
  return res.data.data;
}

export async function updateTaskAssignment(
  taskId: string,
  assignedTo: string,
): Promise<Task> {
  const res = await api.patch<ApiResponse<Task>>(
    `/api/tasks/${taskId}/assignment/`,
    { assigned_to: assignedTo },
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to update task assignment");
  }
  return res.data.data;
}

export async function getTaskHistory(
  taskId: string,
): Promise<TaskActivity[]> {
  const res = await api.get<ApiResponse<PaginatedResults<TaskActivity>>>(
    `/api/tasks/${taskId}/history/`,
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch task history");
  }
  return res.data.data.results;
}

export async function getTaskSource(taskId: string): Promise<TaskSource> {
  const res = await api.get<ApiResponse<TaskSource>>(
    `/api/tasks/${taskId}/source/`,
  );
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch task source");
  }
  return res.data.data;
}
