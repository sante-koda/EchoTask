"use client";

import { CalendarClock } from "lucide-react";
import { format, isPast, isToday, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

export function DeadlineDisplay({ deadline }: { deadline: string | null }) {
  if (!deadline) {
    return (
      <span className="text-xs text-text-secondary">No deadline</span>
    );
  }

  const date = parseISO(deadline);
  const overdue = isPast(date) && !isToday(date);
  const dueToday = isToday(date);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs",
        overdue
          ? "text-error"
          : dueToday
            ? "text-warning"
            : "text-text-secondary",
      )}
    >
      <CalendarClock className="h-3.5 w-3.5" />
      {format(date, "MMM d, yyyy")}
      {overdue && " (overdue)"}
      {dueToday && " (today)"}
    </span>
  );
}
