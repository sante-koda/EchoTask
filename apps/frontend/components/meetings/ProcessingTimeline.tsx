"use client";

import { CheckCircle2, Circle, Loader2, XCircle, Upload, Mic, Brain, FileText, Sparkles, Clock, Send } from "lucide-react";
import type { ProcessingStatus } from "@/types/meeting";
import { cn } from "@/lib/utils";

interface ProcessingTimelineProps {
  status: ProcessingStatus;
  lastProcessingStage?: ProcessingStatus | "";
}

interface Stage {
  key: ProcessingStatus;
  label: string;
  icon: typeof Upload;
  description: string;
}

const stages: Stage[] = [
  { key: "uploaded", label: "Uploaded", icon: Upload, description: "File stored successfully" },
  { key: "queued", label: "Queued", icon: FileText, description: "Waiting for processing worker" },
  { key: "transcribing", label: "Submitting", icon: Send, description: "Submitting to AssemblyAI" },
  { key: "transcription_submitted", label: "Submitted", icon: Clock, description: "Awaiting transcription start" },
  { key: "transcription_processing", label: "Processing", icon: Mic, description: "AssemblyAI transcribing audio" },
  { key: "transcribed", label: "Transcribed", icon: FileText, description: "Transcription complete" },
  { key: "analyzing", label: "Analyzing", icon: Brain, description: "AI extracting insights" },
  { key: "validating", label: "Validating", icon: FileText, description: "Checking AI response" },
  { key: "insights_ready", label: "Insights Ready", icon: Sparkles, description: "AI insights available" },
];

const statusOrder: ProcessingStatus[] = [
  "uploaded", "queued", "transcribing", "transcription_submitted",
  "transcription_processing", "transcribed", "analyzing",
  "validating", "insights_ready", "completed",
];

function getStageState(status: ProcessingStatus, stageKey: ProcessingStatus, lastProcessingStage?: ProcessingStatus | ""): "done" | "current" | "pending" | "failed" {
  if (status === "none") return "pending";
  if (status === "failed" && lastProcessingStage) {
    const failedIdx = statusOrder.indexOf(lastProcessingStage);
    const stageIdx = statusOrder.indexOf(stageKey);
    if (stageIdx < failedIdx) return "done";
    if (stageIdx === failedIdx) return "failed";
    return "pending";
  }
  if (status === "failed") {
    if (stageKey === "uploaded") return "done";
    const stageIdx = statusOrder.indexOf(stageKey);
    const failedIdx = statusOrder.indexOf(status);
    if (stageIdx < failedIdx) return "done";
    if (stageIdx === failedIdx) return "current";
    return "pending";
  }
  if (status === "transcription_submitted" || status === "transcription_processing") {
    const stageIdx = statusOrder.indexOf(stageKey);
    const statusIdx = statusOrder.indexOf(status);
    if (statusIdx === -1) return "pending";
    if (stageIdx < statusIdx) return "done";
    if (stageIdx === statusIdx) return "current";
    return "pending";
  }
  const statusIdx = statusOrder.indexOf(status);
  const stageIdx = statusOrder.indexOf(stageKey);
  if (statusIdx === -1) return "pending";
  if (stageIdx < statusIdx) return "done";
  if (stageIdx === statusIdx) return "current";
  return "pending";
}

export function ProcessingTimeline({ status, lastProcessingStage }: ProcessingTimelineProps) {
  if (status === "none") return null;

  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-5">
      <h4 className="mb-4 text-sm font-semibold text-text-primary">Processing Pipeline</h4>
      <div className="space-y-0">
        {stages.map((stage, idx) => {
          const stageState = getStageState(status, stage.key, lastProcessingStage);
          const isLast = idx === stages.length - 1;
          const Icon = stage.icon;

          return (
            <div key={stage.key} className="relative flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all duration-300",
                    stageState === "done" && "border-success bg-success/10",
                    stageState === "current" && "border-accent-primary bg-accent-soft",
                    stageState === "pending" && "border-border-primary bg-surface-2",
                    stageState === "failed" && "border-error bg-error/10",
                  )}
                >
                  {stageState === "done" && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                  {stageState === "current" && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-primary" />
                  )}
                  {stageState === "pending" && <Circle className="h-3.5 w-3.5 text-text-secondary" />}
                  {stageState === "failed" && <XCircle className="h-3.5 w-3.5 text-error" />}
                </div>
                {!isLast && (
                  <div
                    className={cn(
                      "mt-0.5 w-0.5 flex-1",
                      stageState === "done" ? "bg-success/30" : "bg-border-primary",
                    )}
                  />
                )}
              </div>

              <div className={cn("pb-6", isLast && "pb-0")}>
                <div className="flex items-center gap-2">
                  <Icon className={cn(
                    "h-3.5 w-3.5",
                    stageState === "done" && "text-success",
                    stageState === "current" && "text-accent-primary",
                    stageState === "pending" && "text-text-secondary",
                  )} />
                  <span
                    className={cn(
                      "text-sm font-medium",
                      stageState === "done" && "text-success",
                      stageState === "current" && "text-accent-primary",
                      stageState === "pending" && "text-text-secondary",
                    )}
                  >
                    {stage.label}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-text-secondary">{stage.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
