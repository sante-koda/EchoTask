"use client";

import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface SourceReferenceProps {
  timestamp?: string | null;
  segmentId?: string | null;
  className?: string;
}

export function SourceReference({
  timestamp,
  segmentId,
  className,
}: SourceReferenceProps) {
  const handleJump = () => {
    if (!segmentId) return;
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
    <div className={cn("flex items-center gap-2", className)}>
      {timestamp && (
        <span className="text-[11px] font-mono text-text-secondary">{timestamp}</span>
      )}
      <button
        type="button"
        onClick={handleJump}
        disabled={!segmentId}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-accent-primary hover:text-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ExternalLink className="h-3 w-3" />
        Jump to transcript
      </button>
    </div>
  );
}
