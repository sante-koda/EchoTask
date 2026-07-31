export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: { code: string; message: string } | null;
}

export interface PaginatedResults<T> {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
}
