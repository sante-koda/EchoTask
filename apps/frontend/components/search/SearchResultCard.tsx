"use client";

import { CheckCircle2, Circle, Clock, MessageSquare, Play, Scale } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { formatTimestamp } from "@/lib/formatters";
import type { SearchResult } from "@/types/search";

const statusColors: Record<string, string> = {
  TODO: "border-border-primary bg-surface-2 text-text-secondary",
  IN_PROGRESS: "bg-accent-soft text-accent-primary border-accent-primary/30",
  DONE: "bg-success/10 text-success border-success/30",
  BLOCKED: "bg-error/10 text-error border-error/30",
};

const statusIcons: Record<string, typeof Circle> = {
  TODO: Circle,
  IN_PROGRESS: Play,
  DONE: CheckCircle2,
  BLOCKED: Clock,
};

function MeetingCard({ result }: { result: SearchResult }) {
  return (
    <div className="group rounded-lg border border-border-primary bg-surface-1 p-4 transition-all duration-150 hover:border-border-primary hover:shadow-sm">
      <Link href={`/app/meetings/${result.meeting_id}`} className="block">
        <h3 className="font-sans text-base font-semibold text-text-primary group-hover:text-accent-primary transition-colors">
          {result.title}
        </h3>
        {result.description && (
          <p className="mt-1 text-sm text-text-secondary line-clamp-2">{result.description}</p>
        )}
        <div className="mt-3 flex items-center gap-3 text-xs text-text-secondary">
          {result.created_at && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {format(new Date(result.created_at), "MMM d, yyyy")}
            </span>
          )}
          {result.participants && (
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {result.participants}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
}

function TaskCard({ result }: { result: SearchResult }) {
  const StatusIcon = statusIcons[result.status || "TODO"] || Circle;
  return (
    <div className="group rounded-lg border border-border-primary bg-surface-1 p-4 transition-all duration-150 hover:border-border-primary hover:shadow-sm">
      <Link href={`/app/tasks/${result.id}`} className="block">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-sans text-base font-semibold text-text-primary group-hover:text-accent-primary transition-colors">
            {result.title}
          </h3>
          {result.status && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium flex-shrink-0",
                statusColors[result.status],
              )}
            >
              <StatusIcon className="h-3 w-3" />
              {result.status.replace("_", " ")}
            </span>
          )}
        </div>
        {result.description && (
          <p className="mt-1 text-sm text-text-secondary line-clamp-2">{result.description}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-text-secondary">
          {result.assigned_user_name && (
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {result.assigned_user_name}
            </span>
          )}
          {result.deadline && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {format(new Date(result.deadline), "MMM d, yyyy")}
            </span>
          )}
          {result.meeting_id && (
            <span>From meeting</span>
          )}
        </div>
      </Link>
    </div>
  );
}

function TranscriptCard({ result }: { result: SearchResult }) {
  return (
    <div className="rounded-lg border border-border-primary bg-surface-1 p-4">
      <Link href={`/app/meetings/${result.meeting_id}?transcript=${result.transcript_id || ""}`}>
        <div className="flex items-start gap-2">
          <span className="flex-shrink-0 rounded bg-accent-soft px-1.5 py-0.5 text-xs font-mono text-accent-primary">
            {result.timestamp ? formatTimestamp(result.timestamp) : "00:00"}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-text-primary">{result.text}</p>
            {result.speaker && (
              <p className="mt-1 text-xs text-text-secondary">{result.speaker}</p>
            )}
            <p className="mt-1 text-xs text-text-secondary">
              In: <span className="font-medium text-text-primary">{result.title}</span>
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
}

function InsightCard({ result }: { result: SearchResult }) {
  const iconMap: Record<string, typeof Scale> = {
    decision: Scale,
    risk: Scale,
    question: Scale,
  };
  const InsightIcon = iconMap[result.insight_type || "decision"] || Scale;

  return (
    <div className="rounded-lg border border-border-primary bg-surface-1 p-4">
      <Link href={`/app/meetings/${result.meeting_id}`} className="block">
        <div className="flex items-center gap-2 mb-2">
          <InsightIcon className="h-4 w-4 text-accent-primary" />
          <span className="text-xs font-medium text-accent-primary capitalize">
            {result.insight_type || "Insight"}
          </span>
          {result.confidence_score !== undefined && (
            <span className="text-xs text-text-secondary">
              {(result.confidence_score * 100).toFixed(0)}% confidence
            </span>
          )}
        </div>
        <p className="text-sm text-text-primary line-clamp-3">{result.content}</p>
      </Link>
    </div>
  );
}

interface SearchResultCardProps {
  result: SearchResult;
}

export function SearchResultCard({ result }: SearchResultCardProps) {
  switch (result.type) {
    case "meeting":
      return <MeetingCard result={result} />;
    case "task":
      return <TaskCard result={result} />;
    case "transcript":
      return <TranscriptCard result={result} />;
    default:
      return <InsightCard result={result} />;
  }
}
