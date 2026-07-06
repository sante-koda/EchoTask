"use client";

import { BarChart3, Calendar, ListChecks, TrendingUp } from "lucide-react";
import { MockupCard } from "./mockup-card";

const stats = [
  { icon: ListChecks, label: "Total Tasks", value: "24", trend: "+12%", color: "text-accent-primary" },
  { icon: Calendar, label: "Meetings This Week", value: "8", trend: "+3", color: "text-success" },
  { icon: BarChart3, label: "Completed Tasks", value: "16", trend: "67%", color: "text-info" },
  { icon: TrendingUp, label: "AI Accuracy", value: "94%", trend: "+2%", color: "text-success" },
];

export function DashboardMockup() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <MockupCard key={stat.label}>
            <div className="flex items-center justify-between">
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
              <span className="text-[10px] font-medium text-success">{stat.trend}</span>
            </div>
            <p className="mt-2 text-lg font-bold text-text-primary">{stat.value}</p>
            <p className="text-[10px] text-text-secondary">{stat.label}</p>
          </MockupCard>
        ))}
      </div>
      <MockupCard>
        <div className="flex items-center justify-between border-b border-border-primary pb-2">
          <span className="text-xs font-semibold text-text-primary">Recent Meetings</span>
        </div>
        {["Q4 Planning", "Sprint Review", "Design Sync"].map((m) => (
          <div key={m} className="flex items-center justify-between border-b border-border-primary py-2 last:border-0">
            <span className="text-xs text-text-primary">{m}</span>
            <span className="text-[10px] text-text-secondary">2 hrs ago</span>
          </div>
        ))}
      </MockupCard>
    </div>
  );
}
