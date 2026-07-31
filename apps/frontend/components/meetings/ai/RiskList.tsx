"use client";

import { AlertTriangle } from "lucide-react";
import type { Risk } from "@/types/meeting";
import { InsightItem } from "./InsightItem";

interface RiskListProps {
  risks: Risk[];
  onUpdateItem?: (itemId: string, data: Record<string, unknown>) => void;
}

export function RiskList({ risks, onUpdateItem }: RiskListProps) {
  if (risks.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-warning" />
        <h4 className="font-sans text-sm font-semibold text-text-primary">Risks</h4>
        <span className="inline-flex items-center justify-center rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-secondary">
          {risks.length}
        </span>
      </div>
      <div className="space-y-2">
        {risks.map((r, i) => (
          <InsightItem
            key={r.id}
            kind="risk"
            itemId={r.id}
            text={r.description}
            confidence={r.confidence}
            timestamp={r.segment_start_time != null ? String(r.segment_start_time) : null}
            segmentId={r.transcript_segment}
            index={i}
            status={r.status}
            onUpdate={onUpdateItem}
          />
        ))}
      </div>
    </div>
  );
}
