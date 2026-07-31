"use client";

import { ChevronUp, ChevronDown } from "lucide-react";

interface SearchMatchCounterProps {
  matchCount: number;
  currentMatchIndex: number;
  onNext: () => void;
  onPrev: () => void;
}

export function SearchMatchCounter({
  matchCount,
  currentMatchIndex,
  onNext,
  onPrev,
}: SearchMatchCounterProps) {
  if (matchCount === 0) return null;

  return (
    <div className="flex items-center gap-1 text-xs text-text-secondary">
      <span className="whitespace-nowrap">
        {currentMatchIndex + 1} of {matchCount} matches
      </span>
      <button
        type="button"
        onClick={onPrev}
        disabled={matchCount <= 1}
        className="rounded p-0.5 hover:bg-surface-2 transition-colors disabled:opacity-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
        aria-label="Previous match"
      >
        <ChevronUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={matchCount <= 1}
        className="rounded p-0.5 hover:bg-surface-2 transition-colors disabled:opacity-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
        aria-label="Next match"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
