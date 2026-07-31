"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ConfidenceIndicator } from "./ConfidenceIndicator";
import { TranscriptReference } from "./TranscriptReference";

export type InsightType = "summary" | "decision" | "risk" | "question" | "task";

interface InsightCardProps {
  type: InsightType;
  content: string;
  confidence: number;
  segmentId?: string | null;
  segmentStartTime?: number | null;
  segmentText?: string | null;
  className?: string;
  index?: number;
}

const typeLabels: Record<InsightType, string> = {
  summary: "Summary",
  decision: "Decision",
  risk: "Risk",
  question: "Question",
  task: "Task",
};

const typeColors: Record<InsightType, string> = {
  summary: "text-accent-primary bg-accent-soft border-accent-primary/30",
  decision: "text-accent-primary bg-accent-soft border-accent-primary/30",
  risk: "text-warning bg-warning/10 border-warning/30",
  question: "text-info bg-info/10 border-info/30",
  task: "text-success bg-success/10 border-success/30",
};

export function InsightCard({
  type,
  content,
  confidence,
  segmentId,
  segmentStartTime,
  segmentText,
  className,
  index = 0,
}: InsightCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={cn(
        "rounded-xl border border-border-primary bg-surface-1 p-4",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
          typeColors[type],
        )}
      >
        {typeLabels[type]}
      </span>

      <p className="mt-3 text-sm text-text-primary leading-relaxed">{content}</p>

      <div className="mt-3 space-y-2">
        <ConfidenceIndicator score={confidence} />
        <TranscriptReference
          segmentId={segmentId ?? null}
          startTime={segmentStartTime ?? null}
          segmentText={segmentText ?? null}
        />
      </div>
    </motion.div>
  );
}
