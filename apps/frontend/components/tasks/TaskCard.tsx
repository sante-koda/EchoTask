"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, FileText, User, ExternalLink } from "lucide-react";
import type { Task } from "@/types/task";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { DeadlineDisplay } from "@/components/tasks/DeadlineDisplay";
import { ConfidenceIndicator } from "@/components/tasks/ConfidenceIndicator";

interface TaskCardProps {
  task: Task;
  onStatusChange?: (taskId: string, status: string) => void;
}

export function TaskCard({ task, onStatusChange }: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-border-primary bg-bg-secondary p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center justify-center rounded p-0.5 text-text-secondary hover:text-text-primary"
              aria-label={expanded ? "Collapse" : "Expand"}
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
            <h3 className="truncate text-sm font-semibold text-text-primary">
              {task.title}
            </h3>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-text-secondary">
            <TaskStatusBadge status={task.status} />
            <DeadlineDisplay deadline={task.deadline} />
            <ConfidenceIndicator score={task.confidence_score} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/app/tasks/${task.id}`}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-accent-primary hover:bg-accent-soft transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Task
          </Link>
          {onStatusChange && (
            <select
              value={task.status}
              onChange={(e) => onStatusChange(task.id, e.target.value)}
              className="rounded-md border border-border-primary bg-surface-1 px-2 py-1 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2 border-t border-border-primary pt-3">
          {task.description && (
            <p className="text-sm text-text-secondary">{task.description}</p>
          )}
          <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
            <div className="flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{task.meeting_title}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">
                {task.assigned_user_name ?? "Unassigned"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
