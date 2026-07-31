"use client";

import { AlertTriangle } from "lucide-react";
import type { Risk } from "@/types/meeting";

interface RiskCardProps {
  risk: Risk;
}

export function RiskCard({ risk }: RiskCardProps) {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-warning shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary">{risk.description}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-text-secondary">
            <span>Confidence: {Math.round(risk.confidence * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
