"use client";

import { TranscriptSearch } from "./TranscriptSearch";

interface TranscriptToolbarProps {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchMatchCount: number;
  currentMatchIndex: number;
  onNextMatch: () => void;
  onPrevMatch: () => void;
}

export function TranscriptToolbar({
  searchQuery,
  onSearchQueryChange,
  searchMatchCount,
  currentMatchIndex,
  onNextMatch,
  onPrevMatch,
}: TranscriptToolbarProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <TranscriptSearch
          query={searchQuery}
          onQueryChange={onSearchQueryChange}
          matchCount={searchMatchCount}
          currentMatchIndex={currentMatchIndex}
          onNext={onNextMatch}
          onPrev={onPrevMatch}
        />
      </div>
    </div>
  );
}
