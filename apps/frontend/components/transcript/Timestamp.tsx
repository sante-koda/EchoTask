"use client";

import { Clock } from "lucide-react";
import { formatTimestamp } from "@/lib/formatters";

interface TimestampProps {
  startTime: number;
  totalDuration?: number;
  onClick?: () => void;
}

export function Timestamp({ startTime, totalDuration, onClick }: TimestampProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-mono font-medium text-accent-primary hover:bg-accent-soft transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
      aria-label={`Jump to ${formatTimestamp(startTime, totalDuration)}`}
    >
      <Clock className="h-3 w-3" />
      {formatTimestamp(startTime, totalDuration)}
    </button>
  );
}
