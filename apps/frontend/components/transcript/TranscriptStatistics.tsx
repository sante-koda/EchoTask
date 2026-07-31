"use client";

import { format } from "date-fns";
import { Languages, Clock, Hash, CalendarDays, Microscope, Timer, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Transcript } from "@/types/meeting";

interface TranscriptStatisticsProps {
  transcript: Transcript;
  segmentCount: number;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}m ${s}s`;
}

const statusLabel: Record<string, string> = {
  queued: "Queued",
  transcribing: "Transcribing",
  completed: "Completed",
  failed: "Failed",
};

const statusColor: Record<string, string> = {
  queued: "text-warning",
  transcribing: "text-info",
  completed: "text-success",
  failed: "text-error",
};

interface StatItemProps {
  icon: typeof Languages;
  label: string;
  value: string;
  valueColor?: string;
}

function StatItem({ icon: Icon, label, value, valueColor }: StatItemProps) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-border-primary bg-surface-1 p-3">
      <Icon className="h-4 w-4 text-text-secondary mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">{label}</p>
        <p className={cn("mt-0.5 text-sm font-semibold text-text-primary truncate", valueColor)}>{value}</p>
      </div>
    </div>
  );
}

export function TranscriptStatistics({ transcript, segmentCount }: TranscriptStatisticsProps) {
  const stats: StatItemProps[] = [
    {
      icon: Languages,
      label: "Language",
      value: transcript.language
        ? new Intl.DisplayNames(["en"], { type: "language" }).of(transcript.language) ?? transcript.language
        : "—",
    },
    {
      icon: Clock,
      label: "Duration",
      value: formatDuration(transcript.duration_seconds),
    },
    {
      icon: Hash,
      label: "Segments",
      value: String(segmentCount),
    },
    {
      icon: CalendarDays,
      label: "Generated",
      value: transcript.processing_completed_at
        ? format(new Date(transcript.processing_completed_at), "MMM d, HH:mm")
        : "—",
    },
    {
      icon: Microscope,
      label: "Model",
      value: transcript.whisper_model || "—",
    },
    {
      icon: Timer,
      label: "Processing",
      value: formatDuration(transcript.processing_duration_seconds),
    },
    {
      icon: BadgeCheck,
      label: "Status",
      value: statusLabel[transcript.status] ?? transcript.status,
      valueColor: statusColor[transcript.status],
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
      {stats.map((stat) => (
        <StatItem key={stat.label} {...stat} />
      ))}
    </div>
  );
}
