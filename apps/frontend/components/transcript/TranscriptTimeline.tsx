"use client";

import { TranscriptSegment } from "./TranscriptSegment";
import type { TranscriptSegment as Segment } from "@/types/meeting";

interface TranscriptTimelineProps {
  segments: Segment[];
  activeSegmentIndex: number | null;
  searchQuery: string;
  totalDuration?: number;
  onTimestampClick: (startTime: number) => void;
}

export function TranscriptTimeline({
  segments,
  activeSegmentIndex,
  searchQuery,
  totalDuration,
  onTimestampClick,
}: TranscriptTimelineProps) {
  return (
    <div className="space-y-1" role="list" aria-label="Transcript segments">
      {segments.map((segment, index) => (
        <div key={segment.id} role="listitem">
          <TranscriptSegment
            segment={segment}
            isActive={activeSegmentIndex === index}
            searchQuery={searchQuery}
            totalDuration={totalDuration}
            onTimestampClick={onTimestampClick}
          />
        </div>
      ))}
    </div>
  );
}
