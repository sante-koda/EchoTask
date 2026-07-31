"use client";

import { Loader2, Search, Sparkles, MessageSquare, BarChart3 } from "lucide-react";
import type { SearchResult } from "@/types/search";
import { groupResults } from "@/services/search.service";
import { SearchResultCard } from "./SearchResultCard";

interface SearchResultsProps {
  query: string;
  results: SearchResult[];
  total: number;
  isLoading: boolean;
  isError: boolean;
  page: number;
  totalPages: number;
  onLoadMore: () => void;
}

const groupIcons: Record<string, typeof Sparkles> = {
  Meetings: MessageSquare,
  Transcripts: MessageSquare,
  Tasks: BarChart3,
  Insights: Sparkles,
};

export function SearchResults({
  query,
  results,
  total,
  isLoading,
  isError,
  page,
  totalPages,
  onLoadMore,
}: SearchResultsProps) {
  if (isLoading && results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-accent-primary" />
        <p className="mt-3 text-sm text-text-secondary">Searching...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
        <Search className="h-10 w-10 text-error" />
        <h3 className="mt-4 text-base font-semibold text-text-primary">Search failed</h3>
        <p className="mt-1 text-sm text-text-secondary">Something went wrong. Please try again.</p>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Search className="h-12 w-12 text-text-secondary" />
        <h3 className="mt-4 text-base font-semibold text-text-primary">Search your meeting history</h3>
        <p className="mt-1 text-sm text-text-secondary">
          Find meetings, tasks, decisions, and insights from all your meetings.
        </p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
        <Search className="h-10 w-10 text-text-secondary" />
        <h3 className="mt-4 text-base font-semibold text-text-primary">No results found</h3>
        <p className="mt-1 text-sm text-text-secondary">
          No results match &ldquo;{query}&rdquo;. Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  const groups = groupResults(results);

  return (
    <div className="space-y-6">
      <p className="text-sm text-text-secondary">{total} result{total !== 1 ? "s" : ""}</p>

      {Object.entries(groups).map(([groupLabel, groupResults]) => {
        const GroupIcon = groupIcons[groupLabel] || Sparkles;
        return (
          <div key={groupLabel}>
            <div className="flex items-center gap-2 mb-3">
              <GroupIcon className="h-4 w-4 text-accent-primary" />
              <h2 className="font-sans text-base font-semibold text-text-primary">
                {groupLabel}
              </h2>
              <span className="text-xs text-text-secondary">({groupResults.length})</span>
            </div>
            <div className="space-y-2">
              {groupResults.map((result) => (
                <SearchResultCard key={`${result.type}-${result.id}`} result={result} />
              ))}
            </div>
          </div>
        );
      })}

      {page < totalPages && (
        <div className="flex justify-center pt-4">
          <button
            onClick={onLoadMore}
            disabled={isLoading}
            className="rounded-lg border border-border-primary bg-surface-1 px-6 py-2 text-sm font-medium text-text-primary hover:bg-accent-soft/50 hover:border-border-primary disabled:opacity-50 transition-all duration-150"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </span>
            ) : (
              "Load more"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
