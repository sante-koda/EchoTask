"use client";

import { Brain, CheckCircle2, Clock, FileText, Hourglass, XCircle } from "lucide-react";
import type { AIProcessingStatus } from "@/types/meeting";
import { cn } from "@/lib/utils";

interface ProcessingStatusProps {
  status: AIProcessingStatus;
}

const statusConfig: Record<AIProcessingStatus, { label: string; color: string; pulse?: boolean }> = {
  transcribed: { label: "Transcript Ready", color: "text-success border-success/30 bg-success/10" },
  ai_pending: { label: "AI Pending", color: "text-warning border-warning/30 bg-warning/10", pulse: true },
  analyzing: { label: "Analyzing", color: "text-ai-accent border-ai-accent/30 bg-ai-soft", pulse: true },
  validating: { label: "Validating", color: "text-info border-info/30 bg-info/10", pulse: true },
  insights_ready: { label: "Insights Ready", color: "text-success border-success/30 bg-success/10" },
  failed: { label: "Failed", color: "text-error border-error/30 bg-error/10" },
};

const statusIcons: Record<AIProcessingStatus, typeof Brain> = {
  transcribed: FileText,
  ai_pending: Hourglass,
  analyzing: Brain,
  validating: CheckCircle2,
  insights_ready: CheckCircle2,
  failed: XCircle,
};

export function AIProcessingStatus({ status }: ProcessingStatusProps) {
  const config = statusConfig[status] ?? statusConfig.analyzing;
  const Icon = statusIcons[status] ?? Hourglass;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium",
        config.color,
      )}
    >
      <Icon className={cn("h-4 w-4", config.pulse && "animate-pulse")} />
      {config.label}
    </div>
  );
}
