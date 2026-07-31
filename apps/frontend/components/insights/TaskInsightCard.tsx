"use client";

import { CheckCircle2, Circle, ListTodo } from "lucide-react";
import type { ExtractedTask } from "@/types/meeting";
import { cn } from "@/lib/utils";

interface TaskInsightCardProps {
  task: ExtractedTask;
}

export function TaskInsightCard({ task }: TaskInsightCardProps) {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          {task.status === "approved" ? (
            <CheckCircle2 className="h-4 w-4 text-success" />
          ) : (
            <Circle className="h-4 w-4 text-text-secondary" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-text-primary">{task.title}</h4>
          {task.description && (
            <p className="mt-1 text-xs text-text-secondary">{task.description}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-text-secondary">
            <span>Owner: {task.owner || "Not assigned"}</span>
            <span>Deadline: {task.deadline || "Not detected"}</span>
            <span>Confidence: {Math.round(task.confidence * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
