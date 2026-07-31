"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, RefreshCw, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MeetingInsightsData, ExtractedTask, Decision, Risk, Question, FollowUp } from "@/types/meeting";
import { SummaryCard } from "./SummaryCard";
import { TasksList } from "./TasksList";
import { DecisionList } from "./DecisionList";
import { RiskList } from "./RiskList";
import { QuestionList } from "./QuestionList";
import { FollowUpList } from "./FollowUpList";

export type PanelState = "loading" | "pending" | "completed" | "failed";

interface IntelligencePanelProps {
  isOpen: boolean;
  onClose: () => void;
  state: PanelState;
  onRetry?: () => void;
  data?: MeetingInsightsData | null;
  onUpdateItem?: (type: "task" | "decision" | "risk" | "question" | "follow_up", itemId: string, data: Record<string, unknown>) => void;
  children?: ReactNode;
  className?: string;
}

const stateContent: Record<PanelState, { icon: typeof Brain; title: string; description: string; animate?: boolean }> = {
  loading: {
    icon: RefreshCw,
    title: "Generating meeting intelligence...",
    description: "Please wait while we process the transcript.",
    animate: true,
  },
  pending: {
    icon: Brain,
    title: "AI analysis is still processing",
    description: "Check back shortly.",
  },
  completed: {
    icon: Brain,
    title: "AI Intelligence",
    description: "",
  },
  failed: {
    icon: Brain,
    title: "Unable to generate insights",
    description: "Retry available.",
  },
};

export function IntelligencePanel({
  isOpen,
  onClose,
  state,
  onRetry,
  data,
  onUpdateItem,
  children,
  className,
}: IntelligencePanelProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const config = stateContent[state];
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
            onClick={onClose}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="AI Intelligence"
            initial={{ x: prefersReducedMotion ? 0 : "100%", opacity: prefersReducedMotion ? 0 : 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: prefersReducedMotion ? 0 : "100%", opacity: prefersReducedMotion ? 0 : 1 }}
            transition={prefersReducedMotion ? { duration: 0.15 } : { type: "spring", damping: 28, stiffness: 300 }}
            className={cn(
              "fixed right-0 top-0 z-50 h-full w-full md:w-[420px] md:max-w-[90vw]",
              "border-l border-border-primary bg-surface-1 shadow-lg",
              "flex flex-col",
              className,
            )}
          >
            <div className="flex items-center justify-between border-b border-border-primary px-4 py-3">
              <h3 className="font-sans text-sm font-semibold text-text-primary">
                AI Intelligence
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-text-secondary hover:bg-surface-2 hover:text-text-primary transition-colors" aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {state === "loading" || state === "pending" || state === "failed" ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Icon
                    className={cn(
                      "h-8 w-8",
                      state === "failed" ? "text-error" : "text-ai-accent",
                      config.animate && "animate-spin",
                    )}
                  />
                  <p className={cn(
                    "mt-3 text-sm font-medium",
                    state === "failed" ? "text-error" : "text-text-primary",
                  )}>
                    {config.title}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">{config.description}</p>
                  {state === "failed" && onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="mt-4 rounded-full border border-border-primary bg-surface-1 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-2 transition-colors"
                    >
                      <RefreshCw className="mr-1.5 inline h-3.5 w-3.5" />
                      Retry
                    </button>
                  )}
                </div>
              ) : data ? (
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-ai-accent" />
                    <h2 className="font-sans text-base font-semibold text-text-primary">
                      Meeting Intelligence
                    </h2>
                  </div>

                  {data.insight.summary && (
                    <SummaryCard content={data.insight.summary} />
                  )}

                  <TasksList tasks={data.tasks} onUpdateItem={onUpdateItem ? (id, d) => onUpdateItem("task", id, d) : undefined} />
                  <DecisionList decisions={data.decisions} onUpdateItem={onUpdateItem ? (id, d) => onUpdateItem("decision", id, d) : undefined} />
                  <RiskList risks={data.risks} onUpdateItem={onUpdateItem ? (id, d) => onUpdateItem("risk", id, d) : undefined} />
                  <QuestionList questions={data.questions} onUpdateItem={onUpdateItem ? (id, d) => onUpdateItem("question", id, d) : undefined} />

                  <FollowUpList followUps={data.follow_ups} onUpdateItem={onUpdateItem ? (id, d) => onUpdateItem("follow_up", id, d) : undefined} />

                  {children}
                </div>
              ) : null}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
