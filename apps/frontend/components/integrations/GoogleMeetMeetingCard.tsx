import { Video } from "lucide-react";

import { ImportMeetingButton } from "@/components/integrations/ImportMeetingButton";
import type { ExternalMeeting } from "@/types/integration";

interface GoogleMeetMeetingCardProps {
  meeting: ExternalMeeting;
  onImportComplete: () => void;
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

export function GoogleMeetMeetingCard({ meeting, onImportComplete }: GoogleMeetMeetingCardProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border-primary bg-surface-1 p-4">
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft/50">
          <Video className="h-4 w-4 text-accent-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">{meeting.title}</p>
          <p className="mt-0.5 text-xs text-text-secondary">{formatTime(meeting.start_time)}</p>
          <p className="mt-0.5 text-xs text-text-secondary truncate">{meeting.meeting_url}</p>
        </div>
      </div>
      <div className="flex-shrink-0 ml-3">
        <ImportMeetingButton
          meetingId={meeting.id}
          onImportComplete={onImportComplete}
        />
      </div>
    </div>
  );
}
