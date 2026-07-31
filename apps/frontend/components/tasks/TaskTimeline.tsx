"use client";

import { format, parseISO } from "date-fns";
import {
  Circle,
  User,
  ArrowLeftRight,
  PlusCircle,
} from "lucide-react";
import type { TaskActivity } from "@/types/task";
import { cn } from "@/lib/utils";

const actionConfig: Record<
  string,
  { label: string; icon: typeof Circle; color: string }
> = {
  status_changed: {
    label: "Status changed",
    icon: Circle,
    color: "text-accent-primary border-accent-primary/30",
  },
  assignment_changed: {
    label: "Assignment changed",
    icon: User,
    color: "text-accent-primary border-accent-primary/30",
  },
  task_created: {
    label: "Task created",
    icon: PlusCircle,
    color: "text-success border-success/30",
  },
};

interface TaskTimelineProps {
  activities: TaskActivity[];
  isLoading?: boolean;
}

function formatActivityDescription(activity: TaskActivity): string {
  switch (activity.action) {
    case "status_changed":
      return `Status changed from ${activity.old_value ?? "none"} to ${activity.new_value}`;
    case "assignment_changed":
      return `Reassigned to user`;
    case "task_created":
      return "Task created by AI";
    default:
      return activity.action;
  }
}

export function TaskTimeline({ activities, isLoading }: TaskTimelineProps) {
  if (isLoading) {
    return (
      <div className="py-8 text-center text-sm text-text-secondary">
        Loading activity history...
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-text-secondary">
        No activity recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {activities.map((activity, index) => {
        const config = actionConfig[activity.action] ?? {
          label: activity.action,
          icon: Circle,
          color: "text-text-secondary",
        };
        const Icon = config.icon;
        const isLast = index === activities.length - 1;

        return (
          <div key={activity.id} className="relative flex gap-4 pb-4">
            {!isLast && (
              <div className="absolute left-[7px] top-4 bottom-0 w-px bg-border-primary" />
            )}

            <div
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded-full border-2 bg-bg-primary flex-shrink-0 mt-0.5",
                config.color,
              )}
            >
              <Icon className="h-2.5 w-2.5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-text-primary">
                  {formatActivityDescription(activity)}
                </p>
                <span className="text-xs text-text-secondary flex-shrink-0">
                  {format(parseISO(activity.created_at), "MMM d, HH:mm")}
                </span>
              </div>
              <p className="text-xs text-text-secondary mt-0.5">
                by {activity.performed_by_name}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
