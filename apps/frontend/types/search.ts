export type SearchResultType =
  | "meeting"
  | "transcript"
  | "task"
  | "insight_summary"
  | "insight_decision"
  | "insight_risk"
  | "insight_question";

export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  confidence: number;
  meeting_id?: string | null;
  transcript_segment_id?: string | null;
  timestamp?: number | null;
  description?: string;
  text?: string;
  speaker?: string;
  content?: string;
  insight_type?: string;
  status?: string;
  assigned_user?: string | null;
  assigned_user_name?: string | null;
  deadline?: string | null;
  created_at?: string;
  participants?: string;
  confidence_score?: number;
  transcript_id?: string;
}

export interface SearchResultGroup {
  label: string;
  icon: string;
  results: SearchResult[];
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  total: number;
  page: number;
  total_pages: number;
}

export interface SearchFilters {
  q: string;
  type?: string;
  date?: string;
  date_from?: string;
  date_to?: string;
  user?: string;
  status?: string;
  page?: number;
}
