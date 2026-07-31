"use client";

import { FileText } from "lucide-react";
import type { MeetingInsight } from "@/types/meeting";
import { format } from "date-fns";

interface SummaryCardProps {
  insight: MeetingInsight;
}

export function SummaryCard({ insight }: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-3">
        <FileText className="h-5 w-5 text-accent-primary" />
        <h3 className="font-sans text-lg font-semibold text-text-primary">Meeting Summary</h3>
      </div>
      <p className="text-sm text-text-primary leading-relaxed whitespace-pre-line">{insight.summary}</p>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-text-secondary">
        {insight.processing_completed_at && (
          <span>Processed {format(new Date(insight.processing_completed_at), "MMM d, yyyy h:mm a")}</span>
        )}
        {insight.model_used && <span>Model: {insight.model_used}</span>}
        {insight.prompt_version && <span>Prompt v{insight.prompt_version}</span>}
      </div>
    </div>
  );
}
