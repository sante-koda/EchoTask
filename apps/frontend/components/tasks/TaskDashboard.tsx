"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Inbox,
} from "lucide-react";
import type { Task, TaskStatus } from "@/types/task";
import { getTasks, updateTaskStatus } from "@/services/task.service";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskSkeletonList } from "@/components/skeletons/TaskSkeleton";
import type { SortValue } from "@/components/tasks/TaskFilters";

export function TaskDashboard() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<SortValue>("newest");

  const { data: tasks, isLoading, error, refetch } = useQuery({
    queryKey: ["tasks"],
    queryFn: getTasks,
  });

  const statusMutation = useMutation({
    mutationFn: ({
      taskId,
      status,
    }: {
      taskId: string;
      status: string;
    }) => updateTaskStatus(taskId, status),
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueryData(["tasks"]);
      queryClient.setQueryData(["tasks"], (old: Task[]) =>
        old?.map((t) => (t.id === taskId ? { ...t, status } : t)) ?? [],
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["tasks"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const filteredTasks = useMemo(() => {
    if (!tasks) return [];
    return tasks
      .filter((t) => {
        if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            t.meeting_title.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "deadline": {
            if (!a.deadline) return 1;
            if (!b.deadline) return -1;
            return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
          }
          case "confidence":
            return b.confidence_score - a.confidence_score;
          case "newest":
          default:
            return (
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
            );
        }
      });
  }, [tasks, statusFilter, search, sortBy]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-32 rounded-md bg-surface-2 animate-pulse" />
          <div className="mt-1 h-4 w-48 rounded-md bg-surface-2 animate-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-48 rounded-md bg-surface-2 animate-pulse" />
          <div className="h-9 w-64 rounded-md bg-surface-2 animate-pulse" />
        </div>
        <TaskSkeletonList count={5} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <AlertCircle className="h-10 w-10 text-error" />
        <p className="text-sm text-text-secondary">
          Failed to load tasks. Please try again.
        </p>
        <button
          onClick={() => refetch()}
          className="rounded-full border border-border-primary bg-surface-1 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-2 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">My Tasks</h1>
        <p className="mt-1 text-sm text-text-secondary">
          {tasks?.length ?? 0} task{(tasks?.length ?? 0) !== 1 ? "s" : ""}{" "}
          assigned to you
        </p>
      </div>

      <TaskFilters
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <Inbox className="h-10 w-10 text-text-secondary" />
          <p className="text-sm text-text-secondary">
            {search || statusFilter !== "ALL"
              ? "No tasks match your search."
              : "No tasks assigned yet. Tasks will appear here after AI analysis."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={(taskId, status) =>
                statusMutation.mutate({ taskId, status })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
