import { Calendar } from "lucide-react";

import type { ExternalMeeting } from "@/types/integration";

interface ExternalMeetingCardProps {
  meeting: ExternalMeeting;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ExternalMeetingCard({ meeting }: ExternalMeetingCardProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border-primary bg-surface-1 p-3">
      <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft/50">
        <Calendar className="h-4 w-4 text-accent-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">{meeting.title}</p>
        <p className="mt-0.5 text-xs text-text-secondary">{formatTime(meeting.start_time)}</p>
        {meeting.description && (
          <p className="mt-1 text-xs text-text-secondary line-clamp-1">{meeting.description}</p>
        )}
      </div>
      <span className="flex-shrink-0 rounded-full bg-accent-soft/30 px-2 py-0.5 text-[10px] font-medium text-accent-primary">
        Google Calendar
      </span>
    </div>
  );
}
