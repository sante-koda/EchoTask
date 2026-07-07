"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Clock, FileText, Video, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AudioUploadCard } from "@/components/meetings/AudioUploadCard";
import type { ApiResponse } from "@/types/auth";
import type { Meeting } from "@/types/meeting";
import api from "@/lib/api";

const statusColors: Record<Meeting["status"], string> = {
  draft: "bg-surface-2 text-text-secondary border-border-primary",
  scheduled: "bg-accent-soft text-accent-primary border-accent-primary/30",
  recording: "bg-error/10 text-error border-error/30",
  processing: "bg-warning/10 text-warning border-warning/30",
  completed: "bg-success/10 text-success border-success/30",
  archived: "bg-surface-2 text-text-secondary border-border-strong",
};

const typeIcons: Record<Meeting["meeting_type"], typeof Video> = {
  instant: Video,
  scheduled: Calendar,
  imported: FileText,
};

export default function MeetingDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["meeting", id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Meeting>>(`/api/meetings/${id}/`);
      return res.data;
    },
    enabled: !!id,
    refetchInterval: (query) => {
      const meeting = query.state.data?.data;
      if (!meeting) return false;
      const activeProcessing = meeting.processing_status === "uploaded" || meeting.processing_status === "queued" || meeting.processing_status === "transcribing" || meeting.processing_status === "analyzing";
      return activeProcessing ? 3000 : false;
    },
  });

  const meeting = response?.data;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="h-6 w-24 rounded-md bg-surface-2 animate-pulse mb-6" />
        <div className="h-8 w-3/4 rounded-md bg-surface-2 animate-pulse mb-2" />
        <div className="h-5 w-1/2 rounded-md bg-surface-2 animate-pulse mb-8" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-48 rounded-xl bg-surface-2 animate-pulse" />
          <div className="h-48 rounded-xl bg-surface-2 animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !meeting) {
    return (
      <div className="mx-auto max-w-3xl flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
        <RefreshCw className="h-10 w-10 text-text-secondary" />
        <h3 className="mt-4 text-base font-semibold text-text-primary">Failed to load meeting</h3>
        <p className="mt-1 text-sm text-text-secondary">Something went wrong. Please try again.</p>
        <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  const TypeIcon = typeIcons[meeting.meeting_type];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/app/meetings"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Meetings
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-2xl font-bold text-text-primary">{meeting.title}</h1>
          {meeting.description && (
            <p className="mt-1 text-sm text-text-secondary">{meeting.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                statusColors[meeting.status],
              )}
            >
              {meeting.status}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border-primary bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
              <TypeIcon className="h-3 w-3" />
              {meeting.meeting_type}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>Created {format(new Date(meeting.created_at), "MMM d, yyyy")}</span>
          </div>
          {meeting.scheduled_start && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>Scheduled {format(new Date(meeting.scheduled_start), "MMM d, yyyy h:mm a")}</span>
            </div>
          )}
        </div>
      </div>

      <AudioUploadCard meeting={meeting} />

      <div className="rounded-xl border border-border-primary border-dashed bg-surface-1 p-8 text-center">
        <FileText className="mx-auto h-8 w-8 text-text-secondary" />
        <h3 className="mt-3 text-sm font-semibold text-text-secondary">Transcript</h3>
        <p className="mt-1 text-xs text-text-secondary">Available after processing completes</p>
      </div>

      <div className="rounded-xl border border-border-primary border-dashed bg-surface-1 p-8 text-center">
        <Video className="mx-auto h-8 w-8 text-text-secondary" />
        <h3 className="mt-3 text-sm font-semibold text-text-secondary">AI Insights</h3>
        <p className="mt-1 text-xs text-text-secondary">Available after processing completes</p>
      </div>
    </div>
  );
}
