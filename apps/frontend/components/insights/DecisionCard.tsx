"use client";

import { Scale } from "lucide-react";
import type { Decision } from "@/types/meeting";

interface DecisionCardProps {
  decision: Decision;
}

export function DecisionCard({ decision }: DecisionCardProps) {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-4">
      <div className="flex items-start gap-3">
        <Scale className="mt-0.5 h-4 w-4 text-accent-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary">{decision.content}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-text-secondary">
            <span>Confidence: {Math.round(decision.confidence * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
