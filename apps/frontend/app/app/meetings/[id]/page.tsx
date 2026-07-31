"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Brain, Calendar, Clock, FileText, Video, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageTransition } from "@/components/layout/PageTransition";
import { AudioUploadCard } from "@/components/meetings/AudioUploadCard";
import { TranscriptViewer } from "@/components/transcript/TranscriptViewer";
import { IntelligencePanel } from "@/components/meetings/ai/IntelligencePanel";
import type { PanelState } from "@/components/meetings/ai/IntelligencePanel";
import { AIProcessingStatus } from "@/components/insights/ProcessingStatus";
import { getMeetingInsights, updateExtractedItemStatus } from "@/services/meetings/ai-intelligence.service";
import type { ApiResponse } from "@/types/api";
import type { Meeting, AIStatusData } from "@/types/meeting";
import { transcriptionAvailable, aiProcessingActive, insightsAvailable } from "@/types/meeting";
import api from "@/lib/api";

const statusColors: Record<Meeting["status"], string> = {
  draft: "bg-surface-2 text-text-secondary border-border-primary",
  scheduled: "bg-accent-soft text-accent-primary border-accent-primary/30",
  recording: "bg-error/10 text-error border-error/30",
  processing: "bg-warning/10 text-warning border-warning/30",
  completed: "bg-success/10 text-success border-success/30",
  archived: "bg-surface-2 text-text-secondary border-border-primary",
};

const typeIcons: Record<Meeting["meeting_type"], typeof Video> = {
  instant: Video,
  scheduled: Calendar,
  imported: FileText,
};

export default function MeetingDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [aiPanelOpen, setAiPanelOpen] = useState(false);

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
      const activeProcessing =
        meeting.processing_status === "uploaded" ||
        meeting.processing_status === "queued" ||
        meeting.processing_status === "transcribing" ||
        meeting.processing_status === "transcription_submitted" ||
        meeting.processing_status === "transcription_processing" ||
        meeting.processing_status === "transcribed" ||
        meeting.processing_status === "ai_pending" ||
        meeting.processing_status === "analyzing" ||
        meeting.processing_status === "validating";
      return activeProcessing ? 6000 : false;
    },
  });

  const queryClient = useQueryClient();

  const aiInsightsQuery = useQuery({
    queryKey: ["meeting-insights", id],
    queryFn: () => getMeetingInsights(id),
    enabled: !!id && insightsAvailable(response?.data?.processing_status ?? "none"),
    retry: false,
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ type, itemId, data }: { type: "task" | "decision" | "risk" | "question" | "follow_up"; itemId: string; data: Record<string, unknown> }) =>
      updateExtractedItemStatus(type, itemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meeting-insights", id] });
    },
  });

  const handleUpdateItem = useCallback(
    (type: "task" | "decision" | "risk" | "question" | "follow_up", itemId: string, data: Record<string, unknown>) => {
      updateItemMutation.mutate({ type, itemId, data });
    },
    [updateItemMutation],
  );

  const aiStatusQuery = useQuery({
    queryKey: ["meeting-ai-status", id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AIStatusData>>(`/api/meetings/${id}/ai-status/`);
      return res.data;
    },
    enabled: !!id && aiProcessingActive(response?.data?.processing_status ?? "none"),
    refetchInterval: 10000,
  });

  const meeting = response?.data;
  const insightsData = aiInsightsQuery.data;
  const aiStatus = aiStatusQuery.data?.data;
  const isAiProcessing = meeting && aiProcessingActive(meeting.processing_status);
  const showInsights = meeting && insightsAvailable(meeting.processing_status);
  const showTranscript = meeting && transcriptionAvailable(meeting.processing_status);

  const panelState: PanelState = showInsights
    ? aiInsightsQuery.isError
      ? "failed"
      : "completed"
    : isAiProcessing
      ? "loading"
      : meeting?.processing_status === "failed"
        ? "failed"
        : "pending";

  const hasAiContent = showInsights || isAiProcessing;

  if (isLoading) {
    return (
      <PageTransition className="mx-auto max-w-3xl">
        <div className="h-6 w-24 rounded-md bg-surface-2 animate-pulse mb-6" />
        <div className="h-8 w-3/4 rounded-md bg-surface-2 animate-pulse mb-2" />
        <div className="h-5 w-1/2 rounded-md bg-surface-2 animate-pulse mb-8" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-48 rounded-xl bg-surface-2 animate-pulse" />
          <div className="h-48 rounded-xl bg-surface-2 animate-pulse" />
        </div>
      </PageTransition>
    );
  }

  if (isError || !meeting) {
    return (
      <PageTransition className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
          <RefreshCw className="h-10 w-10 text-text-secondary" />
          <h3 className="mt-4 text-base font-semibold text-text-primary">Failed to load meeting</h3>
          <p className="mt-1 text-sm text-text-secondary">Something went wrong. Please try again.</p>
          <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </PageTransition>
    );
  }

  const TypeIcon = typeIcons[meeting.meeting_type];

  return (
    <>
      <PageTransition className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/app/meetings"
          className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Meetings
        </Link>

        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="font-sans text-2xl font-bold text-text-primary">{meeting.title}</h1>
            {meeting.description && (
              <p className="mt-1 text-sm text-text-secondary">{meeting.description}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                  statusColors[meeting.status],
                )}
              >
                {meeting.status}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border-primary bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-text-secondary">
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

        {showTranscript ? (
          <div className="rounded-xl border border-border-primary bg-surface-1 p-4 sm:p-6">
            <h2 className="mb-4 font-sans text-lg font-semibold text-text-primary flex items-center gap-2">
              <FileText className="h-5 w-5 text-accent-primary" />
              Transcript
            </h2>
            <TranscriptViewer meeting={meeting} />
          </div>
        ) : (
          <div className="rounded-xl border border-border-primary border-dashed bg-surface-1 p-8 text-center">
            <FileText className="mx-auto h-8 w-8 text-text-secondary" />
            <h3 className="mt-3 text-sm font-semibold text-text-secondary">Transcript</h3>
            <p className="mt-1 text-xs text-text-secondary">Available after processing completes</p>
          </div>
        )}

        {hasAiContent && (
          <div className="flex items-center justify-between rounded-xl border border-border-primary bg-surface-1 p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <Brain className="h-5 w-5 text-ai-accent" />
              <div>
                <h3 className="text-sm font-semibold text-text-primary">AI Intelligence</h3>
                <p className="text-xs text-text-secondary">
                  {showInsights
                    ? "Insights ready — review summary, decisions, risks, and questions"
                    : "Gemini is analyzing the transcript..."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isAiProcessing && aiStatus && aiStatus.processing_status && (
                <AIProcessingStatus status={aiStatus.processing_status} />
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => setAiPanelOpen(true)}
              >
                <Brain className="h-4 w-4" />
                {showInsights ? "View Insights" : "View Status"}
              </Button>
            </div>
          </div>
        )}

        {!hasAiContent && meeting.processing_status !== "none" && meeting.processing_status !== "uploaded" && meeting.processing_status !== "queued" && meeting.processing_status !== "transcribing" && meeting.processing_status !== "transcription_submitted" && meeting.processing_status !== "transcription_processing" && (
          <div className="rounded-xl border border-border-primary border-dashed bg-surface-1 p-8 text-center">
            <Brain className="mx-auto h-8 w-8 text-text-secondary" />
            <h3 className="mt-3 text-sm font-semibold text-text-secondary">AI Insights</h3>
            <p className="mt-1 text-xs text-text-secondary">Available after transcription completes</p>
          </div>
        )}
      </PageTransition>

      <IntelligencePanel
        isOpen={aiPanelOpen}
        onClose={() => setAiPanelOpen(false)}
        state={panelState}
        data={insightsData ?? null}
        onRetry={() => aiInsightsQuery.refetch()}
        onUpdateItem={handleUpdateItem}
      />
    </>
  );
}
