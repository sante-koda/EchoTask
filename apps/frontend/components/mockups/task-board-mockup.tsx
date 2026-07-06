"use client";

import { sampleTasks } from "./sample-data";
import { MockupCard } from "./mockup-card";

const statusColors = {
  "open": "bg-warning/10 text-warning",
  "in-progress": "bg-accent-soft text-accent-primary",
  "completed": "bg-success/10 text-success",
} as const;

export function TaskBoardMockup() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">Tasks</h3>
        <span className="text-[10px] text-text-secondary">{sampleTasks.length} items</span>
      </div>
      <div className="space-y-2">
        {sampleTasks.map((task) => (
          <MockupCard key={task.title}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-text-primary truncate">{task.title}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[9px] text-text-secondary">{task.assignee}</span>
                  <span className="text-[9px] text-text-secondary">· {task.deadline}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`rounded px-1.5 py-0.5 text-[8px] font-medium ${statusColors[task.status]}`}>
                  {task.status}
                </span>
                <span className="text-[8px] text-text-secondary">{task.confidence}%</span>
              </div>
            </div>
          </MockupCard>
        ))}
      </div>
    </div>
  );
}
