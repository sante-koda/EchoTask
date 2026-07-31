"use client";

import { cn } from "@/lib/utils";
import { confidencePercentage, confidenceLabel, confidenceColor } from "@/lib/formatters";

interface ConfidenceIndicatorProps {
  score: number;
  className?: string;
}

export function ConfidenceIndicator({ score, className }: ConfidenceIndicatorProps) {
  const percentage = confidencePercentage(score);
  const label = confidenceLabel(percentage);
  const barColor = confidenceColor(percentage);

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-secondary">Confidence</span>
        <span className="font-medium text-text-primary">{percentage}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className={cn("h-full rounded-full transition-all duration-500", barColor)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-[11px] text-text-secondary">{label}</span>
    </div>
  );
}
