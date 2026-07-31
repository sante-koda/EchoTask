"use client";

import { Search, Filter, ArrowUpDown } from "lucide-react";
import type { TaskStatus } from "@/types/task";
import { cn } from "@/lib/utils";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";

const statusFilters: Array<{ label: string; value: TaskStatus | "ALL" }> = [
  { label: "All", value: "ALL" },
  { label: "To Do", value: "TODO" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Done", value: "DONE" },
  { label: "Blocked", value: "BLOCKED" },
];

const sortOptions = [
  { label: "Newest", value: "newest" },
  { label: "Deadline", value: "deadline" },
  { label: "Confidence", value: "confidence" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];

interface TaskFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: TaskStatus | "ALL";
  onStatusFilterChange: (value: TaskStatus | "ALL") => void;
  sortBy: SortValue;
  onSortChange: (value: SortValue) => void;
}

export function TaskFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortChange,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-md border border-border-primary bg-surface-1 py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-accent-primary"
        />
      </div>

      <div className="flex items-center gap-1.5">
        <Filter className="h-4 w-4 text-text-secondary" />
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => onStatusFilterChange(f.value)}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
              statusFilter === f.value
                ? "bg-accent-primary text-white"
                : "bg-surface-2 text-text-secondary hover:text-text-primary",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5">
        <ArrowUpDown className="h-4 w-4 text-text-secondary" />
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortValue)}
          className="rounded-md border border-border-primary bg-surface-1 px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
