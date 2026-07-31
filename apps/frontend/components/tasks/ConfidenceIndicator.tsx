"use client";

import { cn } from "@/lib/utils";
import { confidencePercentage, confidenceColor } from "@/lib/formatters";

export function ConfidenceIndicator({ score }: { score: number }) {
  const percentage = confidencePercentage(score);
  const barColor = confidenceColor(percentage);

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-2">
        <div
          className={cn("h-full rounded-full transition-all", barColor)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs text-text-secondary">{percentage}%</span>
    </div>
  );
}
