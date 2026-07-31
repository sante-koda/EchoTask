"use client";

import type { ProcessingStatus } from "@/types/meeting";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { CheckCircle2, XCircle, Clock, Upload, Mic, Brain, FileText, Hourglass, ShieldCheck, Sparkles, Send, Loader2 } from "lucide-react";

const statusConfig: Record<
  ProcessingStatus,
  { label: string; icon: LucideIcon; color: string; pulse?: boolean }
> = {
  none: { label: "No file", icon: Upload, color: "text-text-secondary border-border-primary bg-surface-2" },
  uploaded: { label: "Uploaded", icon: Upload, color: "text-info border-info/30 bg-info/10" },
  queued: { label: "Queued", icon: Clock, color: "text-warning border-warning/30 bg-warning/10", pulse: true },
  transcribing: { label: "Submitting", icon: Send, color: "text-accent-primary border-accent-primary/30 bg-accent-soft", pulse: true },
  transcription_submitted: { label: "Submitted", icon: Clock, color: "text-warning border-warning/30 bg-warning/10", pulse: true },
  transcription_processing: { label: "Processing", icon: Loader2, color: "text-accent-primary border-accent-primary/30 bg-accent-soft", pulse: true },
  transcribed: { label: "Transcribed", icon: FileText, color: "text-success border-success/30 bg-success/10" },
  ai_pending: { label: "AI Pending", icon: Hourglass, color: "text-warning border-warning/30 bg-warning/10", pulse: true },
  analyzing: { label: "Analyzing", icon: Brain, color: "text-ai-accent border-ai-accent/30 bg-ai-soft", pulse: true },
  validating: { label: "Validating", icon: ShieldCheck, color: "text-info border-info/30 bg-info/10", pulse: true },
  insights_ready: { label: "Insights Ready", icon: Sparkles, color: "text-success border-success/30 bg-success/10" },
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
