"use client";

import { Sparkles, Target, AlertTriangle, HelpCircle, FileText } from "lucide-react";

const capabilities = [
  {
    icon: Target,
    title: "Task Extraction",
    description:
      "Automatically identifies action items, assigns ownership, and extracts deadlines from natural conversation.",
    accent: "text-success",
    bgAccent: "bg-success/10",
  },
  {
    icon: FileText,
    title: "Decision Tracking",
    description:
      "Captures every decision made during the meeting with context and supporting discussion references.",
    accent: "text-accent-primary",
    bgAccent: "bg-accent-soft",
  },
  {
    icon: AlertTriangle,
    title: "Risk Detection",
    description:
      "Flags potential risks, blockers, and concerns mentioned during discussions for proactive management.",
    accent: "text-warning",
    bgAccent: "bg-warning/10",
  },
  {
    icon: HelpCircle,
    title: "Question Tracking",
    description:
      "Identifies unanswered questions and unresolved items that need follow-up after the meeting.",
    accent: "text-info",
    bgAccent: "bg-info/10",
  },
];

export function AIIntelligenceSection() {
  return (
    <section id="ai-intelligence" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-accent-primary/30 bg-accent-soft px-4 py-1.5 text-xs font-medium text-accent-primary">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Intelligence
            </div>

            <h2 className="mt-6 font-display text-3xl font-bold text-text-primary sm:text-4xl">
              Beyond transcription.{" "}
              <span className="bg-gradient-to-r from-[#2F6BFF] to-[#4C8DFF] bg-clip-text text-transparent">
                Real understanding.
              </span>
            </h2>

            <p className="mt-4 text-lg text-text-secondary">
              EchoTask doesn&apos;t just write down what was said — it understands
              what was decided, what needs to happen next, and who is responsible.
            </p>

            <div className="mt-10 space-y-4">
              {capabilities.map((cap) => (
                <div
                  key={cap.title}
                  className="flex gap-4 rounded-xl border border-border-primary bg-surface-1 p-4 shadow-sm"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${cap.bgAccent}`}
                  >
                    <cap.icon className={`h-5 w-5 ${cap.accent}`} />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-text-primary">
                      {cap.title}
                    </h3>
                    <p className="mt-1 text-sm text-text-secondary">
                      {cap.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-glow opacity-60" />
            <div className="relative rounded-2xl border border-border-primary bg-surface-1 p-6 shadow-lg">
              <div className="flex items-center gap-3 border-b border-border-primary pb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#4C8DFF] to-[#7AA7FF] text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    AI Intelligence Report
                  </p>
                  <p className="text-xs text-text-secondary">
                    Q4 Planning · extracted just now
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-4">
                <div className="rounded-lg border border-success/20 bg-success/5 p-3">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-success" />
                    <span className="text-xs font-semibold text-success">Tasks</span>
                  </div>
                  <p className="mt-1 text-sm text-text-primary">
                    Design new onboarding flow (Assignee: @alice, Due: Dec 15)
                  </p>
                  <p className="mt-1 text-sm text-text-primary">
                    Update API documentation (Assignee: @bob, Due: Dec 20)
                  </p>
                </div>
                <div className="rounded-lg border border-accent-primary/20 bg-accent-soft p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-accent-primary" />
                    <span className="text-xs font-semibold text-accent-primary">Decisions</span>
                  </div>
                  <p className="mt-1 text-sm text-text-primary">
                    Postpone microservices migration to Q1 2026
                  </p>
                </div>
                <div className="rounded-lg border border-warning/20 bg-warning/5 p-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <span className="text-xs font-semibold text-warning">Risks</span>
                  </div>
                  <p className="mt-1 text-sm text-text-primary">
                    Third-party API deprecation may affect timeline
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
