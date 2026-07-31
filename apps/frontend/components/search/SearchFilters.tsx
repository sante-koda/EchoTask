"use client";

import { cn } from "@/lib/utils";

interface TypeOption {
  label: string;
  value: string;
}

const typeOptions: TypeOption[] = [
  { label: "All", value: "all" },
  { label: "Meetings", value: "meetings" },
  { label: "Tasks", value: "tasks" },
  { label: "Decisions", value: "decisions" },
  { label: "Risks", value: "risks" },
  { label: "Questions", value: "questions" },
];

const dateOptions: TypeOption[] = [
  { label: "Any time", value: "" },
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "last_7_days" },
  { label: "Last month", value: "last_month" },
];

const statusOptions: TypeOption[] = [
  { label: "Any status", value: "" },
  { label: "TODO", value: "TODO" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Done", value: "DONE" },
  { label: "Blocked", value: "BLOCKED" },
];

interface SearchFiltersProps {
  type: string;
  date: string;
  status: string;
  onTypeChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}

export function SearchFilters({
  type,
  date,
  status,
  onTypeChange,
  onDateChange,
  onStatusChange,
}: SearchFiltersProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-text-secondary mb-2">
          Content Type
        </label>
        <div className="flex flex-wrap gap-1.5">
          {typeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onTypeChange(option.value)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-all duration-150",
                type === option.value
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-primary bg-surface-1 text-text-secondary hover:border-border-primary hover:text-text-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-text-secondary mb-2">
          Date Range
        </label>
        <div className="flex flex-wrap gap-1.5">
          {dateOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onDateChange(option.value)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-all duration-150",
                date === option.value
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-primary bg-surface-1 text-text-secondary hover:border-border-primary hover:text-text-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-text-secondary mb-2">
          Task Status
        </label>
        <div className="flex flex-wrap gap-1.5">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onStatusChange(option.value)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-all duration-150",
                status === option.value
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-primary bg-surface-1 text-text-secondary hover:border-border-primary hover:text-text-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
