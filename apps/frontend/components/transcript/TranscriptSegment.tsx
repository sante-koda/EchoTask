"use client";

import { useRef, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Timestamp } from "./Timestamp";
import type { TranscriptSegment as Segment } from "@/types/meeting";

interface TranscriptSegmentProps {
  segment: Segment;
  isActive: boolean;
  searchQuery: string;
  totalDuration?: number;
  onTimestampClick: (startTime: number) => void;
}

function highlightText(text: string, query: string): ReactNode {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="bg-accent-primary/20 text-text-primary rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

const activeBg = "bg-accent-soft/60 border-l-accent-primary";
const defaultBg = "bg-surface-1 border-l-border-primary";

export function TranscriptSegment({
  segment,
  isActive,
  searchQuery,
  totalDuration,
  onTimestampClick,
}: TranscriptSegmentProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isActive]);

  return (
    <div
      ref={ref}
      id={`segment-${segment.segment_index}`}
      className={cn(
        "group rounded-r-xl border-l-2 px-4 py-3 transition-colors duration-200",
        isActive ? activeBg : defaultBg,
      )}
      role="region"
      aria-label={`Transcript segment at ${segment.start_time}`}
      aria-current={isActive ? "time" : undefined}
    >
      <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
        <Timestamp
          startTime={segment.start_time}
          totalDuration={totalDuration}
          onClick={() => onTimestampClick(segment.start_time)}
        />
        <span className="font-medium text-text-secondary/70">
          {segment.speaker_label === "Speaker Unknown"
            ? "Unknown Speaker"
            : segment.speaker_label || "Speaker"}
        </span>
      </div>
      <p className="text-sm text-text-primary leading-relaxed">
        {highlightText(segment.text, searchQuery)}
      </p>
    </div>
  );
}
