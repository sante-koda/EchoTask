"use client";

import { useQuery } from "@tanstack/react-query";
import { Calendar, ChevronDown, Plus, Search, Clock, CheckCircle, FileText, BarChart3, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { DashboardSkeleton } from "@/components/skeletons/DashboardSkeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorMessage } from "@/components/feedback/ErrorMessage";
import { PageTransition } from "@/components/layout/PageTransition";
import { getMeetings } from "@/services/meeting.service";
import { getTasks } from "@/services/task.service";

type StatusType = "Completed" | "Pending" | "In Progress" | "Failed";

const statusConfig: Record<string, { label: StatusType; dotColor: string }> = {
  completed: { label: "Completed", dotColor: "bg-[#3DBE64]" },
  draft: { label: "Pending", dotColor: "bg-warning" },
  scheduled: { label: "Pending", dotColor: "bg-warning" },
  recording: { label: "In Progress", dotColor: "bg-accent-primary" },
  processing: { label: "In Progress", dotColor: "bg-accent-primary" },
  archived: { label: "Completed", dotColor: "bg-[#3DBE64]" },
  failed: { label: "Failed", dotColor: "bg-error" },
};

function StatCard({ label, value, trend, trendUp, icon: Icon }: { label: string; value: string; trend: string; trendUp: boolean; icon: any }) {
  return (
    <div className="rounded-[20px] bg-gradient-to-br from-dark-green-start to-dark-green-end p-5 shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/70">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-primary/20">
          <Icon className="h-4 w-4 text-accent-primary" />
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      <div className="mt-1.5 flex items-center gap-1">
        <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${
          trendUp ? "bg-accent-primary text-black" : "bg-error/20 text-error"
        }`}>
          {trend}
        </span>
      </div>
    </div>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[20px] bg-gradient-to-br from-dark-green-start to-dark-green-end p-6 shadow-md ${className || ""}`}
    >
      <div className="text-white/80">
        {children}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const meetingsQuery = useQuery({
    queryKey: ["meetings", "dashboard"],
    queryFn: () => getMeetings(),
  });

  const tasksQuery = useQuery({
    queryKey: ["tasks", "dashboard"],
    queryFn: () => getTasks(),
  });

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  if (meetingsQuery.isLoading || tasksQuery.isLoading) {
    return <DashboardSkeleton />;
  }

  if (meetingsQuery.isError || tasksQuery.isError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <ErrorMessage
          title="Failed to load dashboard"
          message="Could not load your meeting data. Please try again."
          onRetry={() => {
            meetingsQuery.refetch();
            tasksQuery.refetch();
          }}
        />
      </div>
    );
  }

  const meetings = meetingsQuery.data?.results || [];
  const tasks = tasksQuery.data || [];

  const completedMeetings = meetings.filter((m) => m.status === "completed" || m.status === "archived").length;
  const completedTasks = tasks.filter((t) => t.status === "DONE").length;
  const totalTasks = tasks.length;
  const totalDuration = meetings.reduce((sum, m) => sum + (m.duration_seconds || 0), 0);
  const hoursTranscribed = Math.round(totalDuration / 3600 * 10) / 10;

  const recentMeetings = meetings.slice(0, 6).map((m) => ({
    id: m.id,
    shortId: m.id ? m.id.slice(0, 8).toUpperCase() : "N/A",
    title: m.title,
    status: (statusConfig[m.status?.toLowerCase()]?.label || "Pending") as StatusType,
    date: m.created_at ? new Date(m.created_at).toLocaleDateString() : "",
    statusKey: m.status?.toLowerCase() || "draft",
  }));

  const tasksByStatus = {
    TODO: tasks.filter((t) => t.status === "TODO").length,
    IN_PROGRESS: tasks.filter((t) => t.status === "IN_PROGRESS").length,
    DONE: tasks.filter((t) => t.status === "DONE").length,
    BLOCKED: tasks.filter((t) => t.status === "BLOCKED").length,
  };

  const meetingsByMonth: Record<string, number> = {};
  meetings.forEach((m) => {
    if (m.created_at) {
      const d = new Date(m.created_at);
      const key = `${d.toLocaleString("default", { month: "short" })} ${d.getFullYear()}`;
      meetingsByMonth[key] = (meetingsByMonth[key] || 0) + 1;
    }
  });
  const chartMonths = Object.keys(meetingsByMonth).slice(-8);
  const chartValues = chartMonths.map((m) => meetingsByMonth[m]);
  const maxChartValue = Math.max(...chartValues, 1);

  return (
    <PageTransition className="min-h-full space-y-6 bg-bg-page">
      <div>
        <h1 className="text-[28px] font-bold text-text-heading">
          {greeting}, {user?.first_name || "there"}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Here&apos;s your meeting intelligence overview
        </p>
      </div>

      {meetings.length === 0 && tasks.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Welcome to EchoTask"
          description="Create your first meeting to get started with AI-powered meeting intelligence."
          action={
            <Link href="/app/meetings">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent-primary px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-accent-hover">
                <Plus className="h-4 w-4" />
                Create your first meeting
              </span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[4fr_5fr_4fr]">
          {/* Column A */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <StatCard
                label="Total Meetings"
                value={`${meetings.length}`}
                trend={`${completedMeetings} completed`}
                trendUp
                icon={FileText}
              />
              <StatCard
                label="Tasks Extracted"
                value={`${totalTasks}`}
                trend={`${completedTasks} done`}
                trendUp={completedTasks > 0}
                icon={CheckCircle}
              />
              <StatCard
                label="Hours Transcribed"
                value={`${hoursTranscribed}`}
                trend={`${meetings.length} recordings`}
                trendUp
                icon={Clock}
              />
              <StatCard
                label="Completion Rate"
                value={totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}%` : "0%"}
                trend={totalTasks > 0 ? `${totalTasks - completedTasks} remaining` : "No tasks"}
                trendUp={completedTasks > 0}
                icon={BarChart3}
              />
            </div>

            <Card>
              <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
              <div className="mt-4 space-y-3">
                <Link
                  href="/app/meetings?new=1"
                  className="flex w-full items-center justify-between rounded-full bg-[#F2FFE0] px-5 py-3 text-sm font-medium text-[#1A1A1A] hover:bg-[#E0F5C0] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Plus className="h-4 w-4 text-accent-primary" />
                    New Meeting
                  </div>
                  <ChevronDown className="h-4 w-4 rotate-[-90deg] text-[#8A8F98]" />
                </Link>
                <Link
                  href="/app/meetings"
                  className="flex w-full items-center justify-between rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-white/60" />
                    Browse Meetings
                  </div>
                  <ChevronDown className="h-4 w-4 rotate-[-90deg] text-white/60" />
                </Link>
              </div>
            </Card>
          </div>

          {/* Column B */}
          <div className="space-y-6">
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Recent Meetings</h2>
                <Link
                  href="/app/meetings"
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/20 transition-colors"
                >
                  View all
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[450px]">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs font-medium text-white/50">
                      <th className="pb-3 pr-4">Meeting</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {recentMeetings.length > 0 ? (
                      recentMeetings.map((item) => (
                        <tr key={item.id} className="border-b border-white/10 last:border-0">
                          <td className="py-3 pr-4">
                            <Link
                              href={`/app/meetings/${item.id}`}
                              className="flex items-center gap-2 group"
                            >
                              <div className={`h-2 w-2 rounded-full ${statusConfig[item.statusKey]?.dotColor || "bg-gray-400"}`} />
                              <span className="text-sm font-medium text-white group-hover:text-accent-primary transition-colors">{item.title}</span>
                            </Link>
                          </td>
                          <td className="py-3 pr-4">
                            <span className="text-xs text-white/80">{item.status}</span>
                          </td>
                          <td className="py-3 pr-4 text-xs text-white/50">{item.date}</td>
                          <td className="py-3 text-center text-xs text-white/50">...</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-sm text-white/50">
                          No recent meetings
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Column C */}
          <div className="space-y-6">
            <Card>
              <h2 className="text-sm font-semibold text-white">Task Overview</h2>
              <div className="mt-6 space-y-4">
                {[
                  { label: "To Do", count: tasksByStatus.TODO, color: "bg-[#8A8F98]" },
                  { label: "In Progress", count: tasksByStatus.IN_PROGRESS, color: "bg-[#8FE000]" },
                  { label: "Done", count: tasksByStatus.DONE, color: "bg-[#3DBE64]" },
                  { label: "Blocked", count: tasksByStatus.BLOCKED, color: "bg-[#E5484D]" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                      <span className="text-sm text-white/80">{item.label}</span>
                    </div>
                    <span className="text-sm font-semibold text-white">{item.count}</span>
                  </div>
                ))}
              </div>

              {totalTasks > 0 && (
                <div className="mt-6">
                  <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full">
                    {[
                      { count: tasksByStatus.TODO, color: "bg-[#8A8F98]" },
                      { count: tasksByStatus.IN_PROGRESS, color: "bg-[#8FE000]" },
                      { count: tasksByStatus.DONE, color: "bg-[#3DBE64]" },
                      { count: tasksByStatus.BLOCKED, color: "bg-[#E5484D]" },
                    ].map((item) =>
                      item.count > 0 ? (
                        <div
                          key={item.color}
                          className={`${item.color} h-full`}
                          style={{ width: `${(item.count / totalTasks) * 100}%` }}
                        />
                      ) : null
                    )}
                  </div>
                  <p className="mt-2 text-xs text-white/50">
                    {Math.round((tasksByStatus.DONE / totalTasks) * 100)}% of tasks completed
                  </p>
                </div>
              )}
            </Card>

            {chartMonths.length > 0 && (
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Meetings Over Time</h2>
                    <p className="mt-0.5 text-xs text-white/50">Monthly meeting count</p>
                  </div>
                </div>

                <div className="relative mt-6">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[maxChartValue, Math.round(maxChartValue * 0.75), Math.round(maxChartValue * 0.5), Math.round(maxChartValue * 0.25), 0].map((val) => (
                      <div key={val} className="flex items-center gap-2">
                        <span className="w-6 text-right text-[10px] text-white/50">{val}</span>
                        <div className="h-px flex-1 bg-white/10" />
                      </div>
                    ))}
                  </div>
                  <div className="relative flex items-end justify-between pt-7" style={{ height: 200 }}>
                    {chartMonths.map((month) => {
                      const count = meetingsByMonth[month];
                      const heightPct = (count / maxChartValue) * 160;
                      return (
                        <div key={month} className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-medium text-white">{count}</span>
                          <div
                            className="w-8 rounded-t-sm bg-gradient-to-t from-[#8FE000] to-[#1F3D1A]"
                            style={{ height: `${heightPct}px` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex justify-between px-1">
                    {chartMonths.map((month) => (
                      <span key={month} className="w-12 text-center text-[10px] text-white/50">
                        {month.split(" ")[0]}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </PageTransition>
  );
}
