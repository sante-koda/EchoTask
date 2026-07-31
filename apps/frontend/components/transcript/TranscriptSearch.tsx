"use client";

import { Search, X } from "lucide-react";
import { SearchMatchCounter } from "./SearchMatchCounter";

interface TranscriptSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
  matchCount: number;
  currentMatchIndex: number;
  onNext: () => void;
  onPrev: () => void;
}

export function TranscriptSearch({
  query,
  onQueryChange,
  matchCount,
  currentMatchIndex,
  onNext,
  onPrev,
}: TranscriptSearchProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search transcript..."
          className="w-full rounded-lg border border-border-primary bg-surface-1 py-2 pl-8 pr-8 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 transition-colors"
          aria-label="Search transcript"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-surface-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5 text-text-secondary" />
          </button>
        )}
      </div>
      <SearchMatchCounter
        matchCount={matchCount}
        currentMatchIndex={currentMatchIndex}
        onNext={onNext}
        onPrev={onPrev}
      />
    </div>
  );
}
