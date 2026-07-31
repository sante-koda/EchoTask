"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";
import { getTaskDetail, updateTaskStatus, updateTaskAssignment, getTaskHistory, getTaskSource } from "@/services/task.service";
import { getUsers } from "@/services/user.service";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { DeadlineDisplay } from "@/components/tasks/DeadlineDisplay";
import { ConfidenceIndicator } from "@/components/tasks/ConfidenceIndicator";
import { TaskAssignmentSelector } from "@/components/tasks/TaskAssignmentSelector";
import { TaskTimeline } from "@/components/tasks/TaskTimeline";
import { TranscriptReference } from "@/components/tasks/TranscriptReference";
import type { TaskStatus } from "@/types/task";

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const taskId = params.id as string;

  const { data: task, isLoading, error, refetch } = useQuery({
    queryKey: ["task", taskId],
    queryFn: () => getTaskDetail(taskId),
  });

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ["task-history", taskId],
    queryFn: () => getTaskHistory(taskId),
  });

  const { data: source, isLoading: sourceLoading } = useQuery({
    queryKey: ["task-source", taskId],
    queryFn: () => getTaskSource(taskId),
  });

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["task-history", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const assignmentMutation = useMutation({
    mutationFn: (userId: string) => updateTaskAssignment(taskId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["task-history", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  if (isLoading) {
    return (
      <PageTransition className="max-w-3xl mx-auto space-y-6">
        <div className="h-4 w-24 rounded bg-surface-2 animate-pulse" />
        <div className="rounded-lg border border-border-primary bg-bg-secondary p-6">
          <div className="h-7 w-3/4 rounded-md bg-surface-2 animate-pulse" />
          <div className="mt-4 h-5 w-1/2 rounded-md bg-surface-2 animate-pulse" />
          <div className="mt-6 h-10 w-64 rounded-md bg-surface-2 animate-pulse" />
        </div>
        <div className="h-24 rounded-lg bg-surface-2 animate-pulse" />
        <div className="h-40 rounded-lg bg-surface-2 animate-pulse" />
      </PageTransition>
    );
  }

  if (error || !task) {
    return (
      <PageTransition className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <AlertCircle className="h-10 w-10 text-error" />
        <p className="text-sm text-text-secondary">Failed to load task.</p>
        <div className="flex items-center gap-3">
          <button
            onClick={() => refetch()}
            className="rounded-full border border-border-primary bg-surface-1 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-2 transition-colors"
          >
            Retry
          </button>
          <button
            onClick={() => router.push("/app/tasks")}
            className="text-sm text-accent-primary hover:underline"
          >
            Back to tasks
          </button>
        </div>
      </PageTransition>
    );
  }

  const userOptions = (users ?? []).map((u) => ({
    id: u.id,
    name: `${u.first_name} ${u.last_name}`.trim() || u.email,
    email: u.email,
  }));

  const currentAssignee = task.assigned_user
    ? { id: task.assigned_user, name: task.assigned_user_name ?? "Unknown" }
    : null;

  return (
    <PageTransition className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => router.push("/app/tasks")}
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to tasks
      </button>

      <div className="rounded-lg border border-border-primary bg-bg-secondary p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-text-primary">
              {task.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <TaskStatusBadge status={task.status} />
              <DeadlineDisplay deadline={task.deadline} />
              <ConfidenceIndicator score={task.confidence_score} />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="text-sm text-text-secondary">Status:</label>
          <select
            value={task.status}
            onChange={(e) => statusMutation.mutate(e.target.value)}
            disabled={statusMutation.isPending}
            className="rounded-md border border-border-primary bg-surface-1 px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-primary disabled:opacity-50"
          >
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
            <option value="BLOCKED">Blocked</option>
          </select>

          <label className="text-sm text-text-secondary">Assigned To:</label>
          <TaskAssignmentSelector
            currentAssignee={currentAssignee}
            users={userOptions}
            onAssign={(userId) => assignmentMutation.mutate(userId)}
            isLoading={assignmentMutation.isPending}
          />
        </div>

        {task.description && (
          <div className="mt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1">
              Description
            </h3>
            <p className="text-sm text-text-primary">{task.description}</p>
          </div>
        )}

        <div className="mt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1">
            Source Meeting
          </h3>
          <p className="text-sm text-accent-primary">{task.meeting_title}</p>
        </div>
      </div>

      <div className="rounded-lg border border-border-primary bg-bg-secondary p-6">
        <h2 className="text-sm font-semibold text-text-primary mb-3">
          Transcript Reference
        </h2>
        <TranscriptReference
          source={source ?? null}
          isLoading={sourceLoading}
        />
      </div>

      <div className="rounded-lg border border-border-primary bg-bg-secondary p-6">
        <h2 className="text-sm font-semibold text-text-primary mb-3">
          Activity History
        </h2>
        <TaskTimeline
          activities={history ?? []}
          isLoading={historyLoading}
        />
      </div>
    </PageTransition>
  );
}
