"use client";

import { Sparkles, Target, AlertTriangle, HelpCircle } from "lucide-react";
import { sampleTasks, sampleDecisions, sampleRisks } from "./sample-data";
import { MockupCard } from "./mockup-card";

export function AIInsightsMockup() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-[#1F3D1A] to-[#8FE000]">
          <Sparkles className="h-3.5 w-3.5 text-white" />
        </div>
        <h3 className="text-sm font-semibold text-text-primary">AI Intelligence Report</h3>
      </div>

      <MockupCard highlighted>
        <div className="flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5 text-success" />
          <span className="text-[10px] font-semibold text-success">Tasks</span>
        </div>
        <div className="mt-1.5 space-y-1">
          {sampleTasks.slice(0, 2).map((task) => (
            <div key={task.title} className="flex items-center justify-between rounded bg-bg-secondary p-1.5">
              <span className="text-[10px] text-text-primary">{task.title}</span>
              <span className="text-[9px] text-text-secondary">{task.assignee}</span>
            </div>
          ))}
        </div>
      </MockupCard>

      <MockupCard>
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="h-3.5 w-3.5 text-warning" />
          <span className="text-[10px] font-semibold text-warning">Decisions</span>
        </div>
        <div className="mt-1.5 space-y-1">
          {sampleDecisions.map((d) => (
            <p key={d.text} className="rounded bg-bg-secondary p-1.5 text-[10px] text-text-primary">
              {d.text}
            </p>
          ))}
        </div>
      </MockupCard>

      <MockupCard>
        <div className="flex items-center gap-1.5">
          <HelpCircle className="h-3.5 w-3.5 text-error" />
          <span className="text-[10px] font-semibold text-error">Risks</span>
        </div>
        <div className="mt-1.5 space-y-1">
          {sampleRisks.map((r) => (
            <div key={r.text} className="flex items-center justify-between rounded bg-bg-secondary p-1.5">
              <span className="text-[10px] text-text-primary">{r.text}</span>
              {r.severity === "high" ? (
                <span className="rounded bg-error/10 px-1 py-0.5 text-[8px] font-medium text-error">HIGH</span>
              ) : (
                <span className="rounded bg-warning/10 px-1 py-0.5 text-[8px] font-medium text-warning">MED</span>
              )}
            </div>
          ))}
        </div>
      </MockupCard>
    </div>
  );
}
