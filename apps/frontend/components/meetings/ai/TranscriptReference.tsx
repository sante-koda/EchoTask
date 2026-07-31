"use client";

import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTimestamp } from "@/lib/formatters";

interface TranscriptReferenceProps {
  segmentId: string | null;
  startTime?: number | null;
  segmentText?: string | null;
  className?: string;
}

export function TranscriptReference({
  segmentId,
  startTime,
  segmentText,
  className,
}: TranscriptReferenceProps) {
  if (!segmentId) return null;

  const handleClick = () => {
    const el = document.getElementById(`segment-${segmentId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-accent-primary", "ring-offset-2", "ring-offset-surface-1");
      setTimeout(() => {
        el.classList.remove("ring-2", "ring-accent-primary", "ring-offset-2", "ring-offset-surface-1");
      }, 3000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-1.5 text-xs text-accent-primary hover:text-accent-hover transition-colors cursor-pointer",
        className,
      )}
    >
      <ExternalLink className="h-3 w-3" />
      <span>
        Source:
        {" "}
        {startTime !== null && startTime !== undefined
          ? formatTimestamp(startTime) ?? "00:00"
          : "Transcript"}
        {" "}
        {segmentText && (
          <span className="text-text-secondary"> &mdash; &ldquo;{segmentText}&rdquo;</span>
        )}
      </span>
    </button>
  );
}
