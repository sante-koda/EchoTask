"use client";

import type { TaskStatus } from "@/types/task";
import { cn } from "@/lib/utils";
import { Circle, CheckCircle2, Play, Ban } from "lucide-react";

const statusConfig: Record<
  TaskStatus,
  { label: string; icon: typeof Circle; color: string }
> = {
  TODO: {
    label: "To Do",
    icon: Circle,
    color: "text-text-secondary border-border-primary bg-surface-2",
  },
  IN_PROGRESS: {
    label: "In Progress",
    icon: Play,
    color: "text-accent-primary border-accent-primary/30 bg-accent-soft",
  },
  DONE: {
    label: "Done",
    icon: CheckCircle2,
    color: "text-success border-success/30 bg-success/10",
  },
  BLOCKED: {
    label: "Blocked",
    icon: Ban,
    color: "text-error border-error/30 bg-error/10",
  },
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const config = statusConfig[status] ?? statusConfig.TODO;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.color,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}
