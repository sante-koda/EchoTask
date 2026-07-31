"use client";

import { ExternalLink, Clock, User as UserIcon } from "lucide-react";
import { formatTimestamp } from "@/lib/formatters";
import type { TaskSource } from "@/types/task";

interface TranscriptReferenceProps {
  source: TaskSource | null;
  isLoading?: boolean;
  onJumpToTranscript?: () => void;
}

export function TranscriptReference({
  source,
  isLoading,
  onJumpToTranscript,
}: TranscriptReferenceProps) {
  if (isLoading) {
    return (
      <div className="rounded-lg border border-border-primary bg-surface-1 p-4">
        <div className="h-4 w-32 animate-pulse rounded bg-surface-2" />
        <div className="mt-2 h-8 w-full animate-pulse rounded bg-surface-2" />
      </div>
    );
  }

  if (!source) {
    return (
      <div className="rounded-lg border border-border-primary bg-surface-1 p-4 text-center text-sm text-text-secondary">
        No transcript source available.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border-primary bg-surface-1 p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Transcript Reference
        </h4>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <Clock className="h-3.5 w-3.5" />
          <span>{formatTimestamp(source.timestamp) ?? "00:00"}</span>
          <UserIcon className="h-3.5 w-3.5 ml-1" />
          <span>{source.speaker_label}</span>
        </div>
      </div>

      <p className="mt-2 text-sm italic text-text-primary border-l-2 border-accent-primary pl-3">
        &ldquo;{source.text}&rdquo;
      </p>

      {onJumpToTranscript && (
        <button
          onClick={onJumpToTranscript}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent-primary hover:text-accent-hover transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Jump To Transcript
        </button>
      )}
    </div>
  );
}
