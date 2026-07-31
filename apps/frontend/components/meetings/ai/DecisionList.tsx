"use client";

import { Scale } from "lucide-react";
import type { Decision } from "@/types/meeting";
import { InsightItem } from "./InsightItem";

interface DecisionListProps {
  decisions: Decision[];
  onUpdateItem?: (itemId: string, data: Record<string, unknown>) => void;
}

export function DecisionList({ decisions, onUpdateItem }: DecisionListProps) {
  if (decisions.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Scale className="h-4 w-4 text-accent-primary" />
        <h4 className="font-sans text-sm font-semibold text-text-primary">Decisions</h4>
        <span className="inline-flex items-center justify-center rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-secondary">
          {decisions.length}
        </span>
      </div>
      <div className="space-y-2">
        {decisions.map((d, i) => (
          <InsightItem
            key={d.id}
            kind="decision"
            itemId={d.id}
            text={d.content}
            confidence={d.confidence}
            timestamp={d.segment_start_time != null ? String(d.segment_start_time) : null}
            segmentId={d.transcript_segment}
            index={i}
            status={d.status}
            onUpdate={onUpdateItem}
          />
        ))}
      </div>
    </div>
  );
}
