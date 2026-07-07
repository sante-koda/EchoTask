"use client";

import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  ListChecks,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const stats = [
  { icon: ListChecks, label: "Total Tasks", value: "24", trend: "+12%", color: "text-accent-primary" },
  { icon: Calendar, label: "Meetings This Week", value: "8", trend: "+3", color: "text-success" },
  { icon: BarChart3, label: "Completed Tasks", value: "16", trend: "67%", color: "text-info" },
  { icon: TrendingUp, label: "AI Accuracy", value: "94%", trend: "+2%", color: "text-success" },
];

const recentMeetings = [
  { title: "Q4 Planning", time: "2 hours ago", participants: 4 },
  { title: "Sprint Review", time: "1 day ago", participants: 6 },
  { title: "Design Sync", time: "2 days ago", participants: 3 },
  { title: "Architecture Review", time: "3 days ago", participants: 5 },
];

const upcomingTasks = [
  { title: "Design new onboarding flow", assignee: "David Kim", deadline: "Dec 20", status: "in-progress" as const },
  { title: "Update API documentation", assignee: "Carol Singh", deadline: "Dec 22", status: "open" as const },
  { title: "User testing session", assignee: "Bob Martinez", deadline: "Dec 18", status: "open" as const },
];

const activities = [
  { text: "Task assigned: Design new onboarding flow", time: "2 hours ago" },
  { text: "Meeting summary ready: Q4 Planning", time: "3 hours ago" },
  { text: "Deadline reminder: API docs due Dec 22", time: "1 day ago" },
  { text: "New meeting: Architecture Review", time: "2 days ago" },
];

function Card({ children, className, highlighted }: { children: React.ReactNode; className?: string; highlighted?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-surface-1 p-5 shadow-sm",
        highlighted ? "border-accent-primary/30 ring-1 ring-accent-primary/20" : "border-border-primary",
        className,
      )}
    >
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text-primary">
          {greeting}, {user?.first_name || "there"}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Here&apos;s your meeting intelligence overview
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center justify-between">
              <stat.icon className={cn("h-5 w-5", stat.color)} />
              <span className="text-xs font-medium text-success">{stat.trend}</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-text-primary">{stat.value}</p>
            <p className="mt-0.5 text-xs text-text-secondary">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between border-b border-border-primary pb-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <Calendar className="h-4 w-4 text-accent-primary" />
                Recent Meetings
              </h2>
            </div>
            <div className="divide-y divide-border-primary">
              {recentMeetings.map((m) => (
                <div key={m.title} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{m.title}</p>
                    <p className="text-xs text-text-secondary">{m.participants} participants</p>
                  </div>
                  <span className="text-xs text-text-secondary">{m.time}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card highlighted>
            <div className="flex items-center justify-between border-b border-border-primary pb-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <Sparkles className="h-4 w-4 text-accent-primary" />
                AI Insights Summary
              </h2>
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-medium text-accent-primary">
                Updated
              </span>
            </div>
            <div className="mt-3 space-y-3">
              <div className="rounded-lg bg-accent-soft/30 border border-accent-primary/20 p-3">
                <p className="text-xs font-medium text-accent-primary">Key Decision</p>
                <p className="mt-1 text-sm text-text-primary">
                  Postpone microservices migration to Q1 2026
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-accent-primary/20">
                    <div className="h-full w-[96%] rounded-full bg-accent-primary" />
                  </div>
                  <span className="text-[10px] font-medium text-accent-primary">96%</span>
                </div>
              </div>
              <div className="rounded-lg bg-accent-soft/30 border border-accent-primary/20 p-3">
                <p className="text-xs font-medium text-accent-primary">Risk Identified</p>
                <p className="mt-1 text-sm text-text-primary">
                  Third-party API deprecation may affect timeline
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-accent-primary/20">
                    <div className="h-full w-[78%] rounded-full bg-warning" />
                  </div>
                  <span className="text-[10px] font-medium text-warning">78%</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between border-b border-border-primary pb-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <Activity className="h-4 w-4 text-accent-primary" />
                Activity
              </h2>
            </div>
            <div className="space-y-3 pt-2">
              {activities.map((a, i) => (
                <div key={i} className="flex gap-3">
                  <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-accent-soft/50">
                    <div className="h-2 w-2 rounded-full bg-accent-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-text-primary">{a.text}</p>
                    <p className="text-xs text-text-secondary">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between border-b border-border-primary pb-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <Clock className="h-4 w-4 text-accent-primary" />
                Upcoming Tasks
              </h2>
            </div>
            <div className="divide-y divide-border-primary">
              {upcomingTasks.map((t) => (
                <div key={t.title} className="flex items-start gap-3 py-3">
                  <CheckCircle2
                    className={cn(
                      "mt-0.5 h-4 w-4 flex-shrink-0",
                      t.status === "in-progress" ? "text-warning" : "text-text-secondary",
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-primary truncate">{t.title}</p>
                    <p className="text-xs text-text-secondary">{t.assignee} · {t.deadline}</p>
                  </div>
                  <span
                    className={cn(
                      "flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                      t.status === "in-progress"
                        ? "bg-warning/10 text-warning"
                        : "bg-accent-soft/50 text-text-secondary",
                    )}
                  >
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
