"use client";

import type { ProcessingStatus } from "@/types/meeting";
import { cn } from "@/lib/utils";
import { Loader2, CheckCircle2, XCircle, Clock, Upload, Mic, Brain, LucideIcon } from "lucide-react";

const statusConfig: Record<
  ProcessingStatus,
  { label: string; icon: LucideIcon; color: string; pulse?: boolean }
> = {
  none: { label: "No file", icon: Upload, color: "text-text-secondary border-border-primary bg-surface-2" },
  uploaded: { label: "Uploaded", icon: Upload, color: "text-info border-info/30 bg-info/10" },
  queued: { label: "Queued", icon: Clock, color: "text-warning border-warning/30 bg-warning/10", pulse: true },
  transcribing: { label: "Transcribing", icon: Mic, color: "text-accent-primary border-accent-primary/30 bg-accent-soft", pulse: true },
  analyzing: { label: "Analyzing", icon: Brain, color: "text-ai-accent border-ai-accent/30 bg-ai-soft", pulse: true },
  completed: { label: "Completed", icon: CheckCircle2, color: "text-success border-success/30 bg-success/10" },
  failed: { label: "Failed", icon: XCircle, color: "text-error border-error/30 bg-error/10" },
};

export function ProcessingStatusBadge({ status }: { status: ProcessingStatus }) {
  const config = statusConfig[status] ?? statusConfig.none;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        config.color,
      )}
    >
      <Icon className={cn("h-3.5 w-3.5", config.pulse && "animate-pulse")} />
      {config.label}
    </span>
  );
}
