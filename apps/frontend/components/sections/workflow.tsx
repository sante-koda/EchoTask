"use client";

import { Mic, FileText, Brain, ListChecks, Rocket } from "lucide-react";

const steps = [
  {
    icon: Mic,
    title: "Record or Upload",
    description:
      "Capture meeting audio in real-time or upload existing recordings. EchoTask supports live recording and file uploads.",
  },
  {
    icon: FileText,
    title: "Automatic Transcription",
    description:
      "State-of-the-art speech-to-text generates accurate, timestamped transcripts with speaker diarization.",
  },
  {
    icon: Brain,
    title: "AI Analysis",
    description:
      "Advanced AI extracts tasks, decisions, risks, and questions from your conversation with confidence scoring.",
  },
  {
    icon: ListChecks,
    title: "Structured Output",
    description:
      "Every extracted item is structured, validated, and linked to the exact transcript segment it came from.",
  },
  {
    icon: Rocket,
    title: "Execution Ready",
    description:
      "Tasks are assigned, tracked, and pushed to your workflow. Nothing falls through the cracks.",
  },
];

export function WorkflowSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">
            From conversation to execution
          </h2>
          <p className="mt-4 text-lg text-text-secondary">
            EchoTask transforms unstructured meetings into actionable intelligence
            in five seamless steps.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="group relative rounded-xl border border-border-primary bg-surface-1 p-6 shadow-sm transition-all duration-200 hover:shadow-md hover:border-border-strong"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-soft text-accent-primary transition-colors group-hover:bg-accent-primary group-hover:text-white">
                <step.icon className="h-6 w-6" />
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-primary text-[10px] font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="font-display text-lg font-semibold text-text-primary">
                  {step.title}
                </h3>
              </div>
              <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
