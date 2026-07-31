"use client";

import { cn } from "@/lib/utils";
import { confidencePercentage, confidenceLabel, confidenceColor } from "@/lib/formatters";

interface ConfidenceBadgeProps {
  score: number;
  className?: string;
}

export function ConfidenceBadge({ score, className }: ConfidenceBadgeProps) {
  const percentage = confidencePercentage(score);
  const label = confidenceLabel(percentage);
  const color = confidenceColor(percentage);

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-secondary">Confidence</span>
        <span className="font-medium text-text-primary">{percentage}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-[11px] font-medium text-text-secondary">{label}</span>
    </div>
  );
}
