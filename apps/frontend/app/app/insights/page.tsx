"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Brain, Calendar, Clock, MessageSquare, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageTransition } from "@/components/layout/PageTransition";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { SummaryCard } from "@/components/meetings/ai/SummaryCard";
import { TasksList } from "@/components/meetings/ai/TasksList";
import { DecisionList } from "@/components/meetings/ai/DecisionList";
import { RiskList } from "@/components/meetings/ai/RiskList";
import { QuestionList } from "@/components/meetings/ai/QuestionList";
import { FollowUpList } from "@/components/meetings/ai/FollowUpList";
import { getMeetingInsights, updateExtractedItemStatus } from "@/services/meetings/ai-intelligence.service";
import { getMeetings } from "@/services/meeting.service";
import type { Meeting, MeetingInsightsData } from "@/types/meeting";

const processingStatusColors: Record<string, string> = {
  insights_ready: "bg-accent-soft text-accent-primary border-accent-primary/30",
  completed: "bg-success/10 text-success border-success/30",
  failed: "bg-error/10 text-error border-error/30",
};

function MeetingListItem({
  meeting,
  isSelected,
  onClick,
}: {
  meeting: Meeting;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-lg border p-4 text-left transition-all duration-150",
        isSelected
          ? "border-accent-primary bg-accent-soft/50"
          : "border-border-primary bg-surface-1 hover:border-border-primary hover:bg-surface-2",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className={cn(
          "text-sm font-semibold truncate",
          isSelected ? "text-accent-primary" : "text-text-primary",
        )}>
          {meeting.title}
        </h3>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium",
            processingStatusColors[meeting.processing_status] ?? "bg-surface-2 text-text-secondary border-border-primary",
          )}
        >
          {meeting.processing_status === "insights_ready" ? "Ready" : meeting.processing_status}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-text-secondary">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {format(new Date(meeting.created_at), "MMM d, yyyy")}
        </span>
        <span className="flex items-center gap-1">
          <MessageSquare className="h-3 w-3" />
          {meeting.owner_name}
        </span>
      </div>
    </button>
  );
}

export default function InsightsOverviewPage() {
  const queryClient = useQueryClient();
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);

  const meetingsQuery = useQuery({
    queryKey: ["meetings", "insights-ready"],
    queryFn: () => getMeetings({ processing_status__in: "insights_ready,completed" }),
  });

  const meetings = meetingsQuery.data?.results ?? [];

  const selectedMeeting = meetings.find((m) => m.id === selectedMeetingId) ?? null;

  const insightsQuery = useQuery({
    queryKey: ["meeting-insights", selectedMeetingId],
    queryFn: () => getMeetingInsights(selectedMeetingId!),
    enabled: !!selectedMeetingId,
  });

  const insightsData: MeetingInsightsData | null = insightsQuery.data ?? null;

  const updateItemMutation = useMutation({
    mutationFn: ({ type, itemId, data }: { type: "task" | "decision" | "risk" | "question" | "follow_up"; itemId: string; data: Record<string, unknown> }) =>
      updateExtractedItemStatus(type, itemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meeting-insights", selectedMeetingId] });
    },
  });

  const handleUpdateItem = useCallback(
    (type: "task" | "decision" | "risk" | "question" | "follow_up", itemId: string, data: Record<string, unknown>) => {
      updateItemMutation.mutate({ type, itemId, data });
    },
    [updateItemMutation],
  );

  function selectMeeting(id: string) {
    setSelectedMeetingId(id);
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <SectionHeader
          icon={Sparkles}
          title="AI Insights"
          description="Review and manage AI-generated insights from your meetings."
        />

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-primary">Meetings with Insights</h2>
              <span className="text-xs text-text-secondary">{meetings.length} meetings</span>
            </div>

            {meetingsQuery.isLoading && (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-lg bg-surface-2" />
                ))}
              </div>
            )}

            {meetingsQuery.isError && (
              <div className="flex flex-col items-center gap-3 rounded-lg border border-border-primary bg-surface-1 p-6 text-center">
                <p className="text-sm text-text-secondary">Failed to load meetings</p>
                <Button variant="secondary" size="sm" onClick={() => meetingsQuery.refetch()}>
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </Button>
              </div>
            )}

            {!meetingsQuery.isLoading && !meetingsQuery.isError && meetings.length === 0 && (
              <div className="rounded-lg border border-dashed border-border-primary bg-surface-1 p-6 text-center">
                <Brain className="mx-auto mb-2 h-6 w-6 text-text-secondary" />
                <p className="text-sm text-text-secondary">No meetings with insights yet.</p>
                <p className="mt-1 text-xs text-text-secondary">
                  Insights appear here after a meeting is transcribed and analyzed.
                </p>
              </div>
            )}

            {!meetingsQuery.isLoading && !meetingsQuery.isError && meetings.length > 0 && (
              <div className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
                {meetings.map((meeting) => (
                  <MeetingListItem
                    key={meeting.id}
                    meeting={meeting}
                    isSelected={selectedMeetingId === meeting.id}
                    onClick={() => selectMeeting(meeting.id)}
                  />
                ))}
              </div>
            )}
          </aside>

          <main className="min-h-[60vh]">
            {!selectedMeeting && (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-border-primary bg-surface-1 p-8 text-center">
                <Brain className="mb-3 h-10 w-10 text-text-secondary" />
                <h3 className="text-base font-semibold text-text-primary">Select a meeting</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  Choose a meeting from the left to view and manage its AI-generated insights.
                </p>
              </div>
            )}

            {selectedMeeting && insightsQuery.isLoading && (
              <div className="space-y-4">
                <div className="h-8 w-48 animate-pulse rounded bg-surface-2" />
                <div className="h-32 animate-pulse rounded-xl bg-surface-2" />
                <div className="h-24 animate-pulse rounded-xl bg-surface-2" />
                <div className="h-24 animate-pulse rounded-xl bg-surface-2" />
              </div>
            )}

            {selectedMeeting && insightsQuery.isError && (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border-primary bg-surface-1 p-8 text-center">
                <RefreshCw className="h-8 w-8 text-text-secondary" />
                <h3 className="text-sm font-semibold text-text-primary">Failed to load insights</h3>
                <p className="text-sm text-text-secondary">Something went wrong. Please try again.</p>
                <Button variant="secondary" size="sm" onClick={() => insightsQuery.refetch()}>
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </Button>
              </div>
            )}

            {selectedMeeting && !insightsQuery.isLoading && !insightsQuery.isError && insightsData && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">{selectedMeeting.title}</h2>
                  <div className="mt-1 flex items-center gap-3 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(selectedMeeting.created_at), "MMM d, yyyy")}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {selectedMeeting.owner_name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-ai-accent" />
                  <h3 className="text-sm font-semibold text-text-primary">Meeting Intelligence</h3>
                </div>

                {insightsData.insight.summary && (
                  <SummaryCard content={insightsData.insight.summary} />
                )}

                <TasksList
                  tasks={insightsData.tasks}
                  onUpdateItem={(id, d) => handleUpdateItem("task", id, d)}
                />
                <DecisionList
                  decisions={insightsData.decisions}
                  onUpdateItem={(id, d) => handleUpdateItem("decision", id, d)}
                />
                <RiskList
                  risks={insightsData.risks}
                  onUpdateItem={(id, d) => handleUpdateItem("risk", id, d)}
                />
                <QuestionList
                  questions={insightsData.questions}
                  onUpdateItem={(id, d) => handleUpdateItem("question", id, d)}
                />
                <FollowUpList
                  followUps={insightsData.follow_ups}
                  onUpdateItem={(id, d) => handleUpdateItem("follow_up", id, d)}
                />
              </div>
            )}
          </main>
        </div>
      </div>
    </PageTransition>
  );
}
