"use client";

import { Brain, CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type ProcessingState = "not_started" | "processing" | "completed" | "failed";

interface AIProcessingStateProps {
  state: ProcessingState;
  className?: string;
}

const stateConfig: Record<ProcessingState, {
  icon: typeof Brain;
  title: string;
  description: string;
  color: string;
  animate?: boolean;
}> = {
  not_started: {
    icon: Clock,
    title: "AI Analysis",
    description: "Waiting for processing...",
    color: "text-text-secondary",
  },
  processing: {
    icon: RefreshCw,
    title: "AI Analysis",
    description: "Generating insights...",
    color: "text-ai-accent",
    animate: true,
  },
  completed: {
    icon: CheckCircle2,
    title: "AI Analysis",
    description: "Ready — Summary, Decisions, Risks, Questions",
    color: "text-success",
  },
  failed: {
    icon: XCircle,
    title: "AI Analysis",
    description: "Unable to generate insights. Retry later.",
    color: "text-error",
  },
};

export function AIProcessingState({ state, className }: AIProcessingStateProps) {
  const config = stateConfig[state];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-8 text-center",
        className,
      )}
    >
      <Icon
        className={cn(
          "h-8 w-8",
          config.color,
          config.animate && "animate-spin",
        )}
      />
      <h3 className={cn("mt-3 text-sm font-semibold", config.color)}>
        {config.title}
      </h3>
      <p className="mt-1 text-xs text-text-secondary">{config.description}</p>
    </div>
  );
}
