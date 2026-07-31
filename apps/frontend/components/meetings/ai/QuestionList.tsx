"use client";

import { HelpCircle } from "lucide-react";
import type { Question } from "@/types/meeting";
import { InsightItem } from "./InsightItem";

interface QuestionListProps {
  questions: Question[];
  onUpdateItem?: (itemId: string, data: Record<string, unknown>) => void;
}

export function QuestionList({ questions, onUpdateItem }: QuestionListProps) {
  if (questions.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <HelpCircle className="h-4 w-4 text-info" />
        <h4 className="font-sans text-sm font-semibold text-text-primary">Questions</h4>
        <span className="inline-flex items-center justify-center rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-secondary">
          {questions.length}
        </span>
      </div>
      <div className="space-y-2">
        {questions.map((q, i) => (
          <InsightItem
            key={q.id}
            kind="question"
            itemId={q.id}
            text={q.content}
            confidence={q.confidence}
            timestamp={q.segment_start_time != null ? String(q.segment_start_time) : null}
            segmentId={q.transcript_segment}
            index={i}
            status={q.status}
            onUpdate={onUpdateItem}
          />
        ))}
      </div>
    </div>
  );
}
