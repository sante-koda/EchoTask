"use client";

import { HelpCircle } from "lucide-react";
import type { Question } from "@/types/meeting";

interface QuestionCardProps {
  question: Question;
}

export function QuestionCard({ question }: QuestionCardProps) {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-4">
      <div className="flex items-start gap-3">
        <HelpCircle className="mt-0.5 h-4 w-4 text-info shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary">{question.content}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-text-secondary">
            <span>Confidence: {Math.round(question.confidence * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
