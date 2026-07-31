"use client";

import {
  AlertTriangle,
  Brain,
  FileText,
  HelpCircle,
  Scale,
} from "lucide-react";
import type { MeetingInsightsData } from "@/types/meeting";
import { InsightDrawer } from "./InsightDrawer";
import { InsightCategory } from "./InsightCategory";
import { InsightCard } from "./InsightCard";
import { AIProcessingState } from "./AIProcessingState";
import type { ProcessingState } from "./AIProcessingState";

interface AIInsightPanelProps {
  isOpen: boolean;
  onClose: () => void;
  insightsData?: MeetingInsightsData | null;
  processingState: ProcessingState;
}

export function AIInsightPanel({
  isOpen,
  onClose,
  insightsData,
  processingState,
}: AIInsightPanelProps) {
  return (
    <InsightDrawer isOpen={isOpen} onClose={onClose}>
      {processingState !== "completed" ? (
        <AIProcessingState state={processingState} />
      ) : insightsData ? (
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-ai-accent" />
            <h2 className="font-sans text-base font-semibold text-text-primary">
              Meeting Intelligence
            </h2>
          </div>

          {insightsData.insight.summary && (
            <div className="rounded-xl border border-border-primary bg-surface-2 p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-accent-primary" />
                <h4 className="font-sans text-sm font-semibold text-text-primary">
                  Summary
                </h4>
              </div>
              <p className="text-sm text-text-primary leading-relaxed">
                {insightsData.insight.summary}
              </p>
            </div>
          )}

          {insightsData.decisions.length > 0 && (
            <InsightCategory
              title="Decisions"
              icon={<Scale className="h-4 w-4" />}
              count={insightsData.decisions.length}
            >
              {insightsData.decisions.map((decision, i) => (
                <InsightCard
                  key={decision.id}
                  type="decision"
                  content={decision.content}
                  confidence={decision.confidence}
                  segmentId={decision.transcript_segment}
                  segmentStartTime={(decision as { segment_start_time?: number | null }).segment_start_time}
                  segmentText={(decision as { segment_text?: string | null }).segment_text}
                  index={i}
                />
              ))}
            </InsightCategory>
          )}

          {insightsData.risks.length > 0 && (
            <InsightCategory
              title="Risks"
              icon={<AlertTriangle className="h-4 w-4" />}
              count={insightsData.risks.length}
            >
              {insightsData.risks.map((risk, i) => (
                <InsightCard
                  key={risk.id}
                  type="risk"
                  content={risk.description}
                  confidence={risk.confidence}
                  segmentId={risk.transcript_segment}
                  segmentStartTime={(risk as { segment_start_time?: number | null }).segment_start_time}
                  segmentText={(risk as { segment_text?: string | null }).segment_text}
                  index={i}
                />
              ))}
            </InsightCategory>
          )}

          {insightsData.questions.length > 0 && (
            <InsightCategory
              title="Questions"
              icon={<HelpCircle className="h-4 w-4" />}
              count={insightsData.questions.length}
            >
              {insightsData.questions.map((question, i) => (
                <InsightCard
                  key={question.id}
                  type="question"
                  content={question.content}
                  confidence={question.confidence}
                  segmentId={question.transcript_segment}
                  segmentStartTime={(question as { segment_start_time?: number | null }).segment_start_time}
                  segmentText={(question as { segment_text?: string | null }).segment_text}
                  index={i}
                />
              ))}
            </InsightCategory>
          )}
        </div>
      ) : null}
    </InsightDrawer>
  );
}
