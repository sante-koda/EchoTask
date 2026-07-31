import api from "@/lib/api";
import type { ApiResponse, PaginatedResults } from "@/types/api";
import type { User } from "@/types/auth";

export async function getUsers(): Promise<User[]> {
  const res = await api.get<ApiResponse<PaginatedResults<User>>>("/api/users/");
  if (!res.data.success || !res.data.data) {
    throw new Error("Failed to fetch users");
  }
  return res.data.data.results;
}
