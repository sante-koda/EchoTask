"use client";

import { ArrowRightCircle } from "lucide-react";
import type { FollowUp } from "@/types/meeting";
import { InsightItem } from "./InsightItem";

interface FollowUpListProps {
  followUps: FollowUp[];
  onUpdateItem?: (itemId: string, data: Record<string, unknown>) => void;
}

export function FollowUpList({ followUps, onUpdateItem }: FollowUpListProps) {
  if (followUps.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <ArrowRightCircle className="h-4 w-4 text-warning" />
        <h4 className="font-sans text-sm font-semibold text-text-primary">Follow-ups</h4>
        <span className="inline-flex items-center justify-center rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-secondary">
          {followUps.length}
        </span>
      </div>
      <div className="space-y-2">
        {followUps.map((f, i) => (
          <InsightItem
            key={f.id}
            kind="follow_up"
            itemId={f.id}
            text={f.content}
            confidence={f.confidence}
            timestamp={f.segment_start_time != null ? String(f.segment_start_time) : null}
            segmentId={f.transcript_segment}
            index={i}
            status={f.status}
            onUpdate={onUpdateItem}
          />
        ))}
      </div>
    </div>
  );
}