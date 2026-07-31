import api from "@/lib/api";
import type { ApiResponse } from "@/types/api";
import type { SearchFilters, SearchResponse, SearchResult } from "@/types/search";

export async function search(filters: SearchFilters): Promise<SearchResponse> {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.type && filters.type !== "all") params.set("type", filters.type);
  if (filters.date) params.set("date", filters.date);
  if (filters.date_from) params.set("date_from", filters.date_from);
  if (filters.date_to) params.set("date_to", filters.date_to);
  if (filters.user) params.set("user", filters.user);
  if (filters.status) params.set("status", filters.status);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));

  const res = await api.get<ApiResponse<SearchResponse>>(`/api/search/?${params.toString()}`);
  if (!res.data.success || !res.data.data) {
    throw new Error("Search failed");
  }
  return res.data.data;
}

export function groupResults(results: SearchResult[]): Record<string, SearchResult[]> {
  const groups: Record<string, SearchResult[]> = {};

  for (const result of results) {
    let groupKey: string;
    if (result.type === "meeting") groupKey = "Meetings";
    else if (result.type === "transcript") groupKey = "Transcripts";
    else if (result.type === "task") groupKey = "Tasks";
    else if (result.type?.startsWith("insight_")) groupKey = "Insights";
    else groupKey = "Other";

    if (!groups[groupKey]) groups[groupKey] = [];
    groups[groupKey].push(result);
  }

  return groups;
}
