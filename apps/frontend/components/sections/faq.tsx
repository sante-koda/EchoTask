"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqItems = [
  {
    question: "How does EchoTask transcribe my meetings?",
    answer:
      "EchoTask uses OpenAI Whisper, a state-of-the-art speech-to-text model, to generate accurate, timestamped transcripts. You can either record directly within the app or upload existing audio files.",
  },
  {
    question: "What meeting platforms does EchoTask support?",
    answer:
      "EchoTask works with any meeting platform. You can upload recordings from Zoom, Google Meet, Microsoft Teams, or record directly in-browser. The system processes audio files in common formats.",
  },
  {
    question: "How accurate is the AI task extraction?",
    answer:
      "Our AI pipeline achieves over 90% accuracy for task extraction in standard business meetings. Each extracted item includes a confidence score and direct transcript reference for verification.",
  },
  {
    question: "Can I edit or reject AI-generated items?",
    answer:
      "Yes. All AI-generated tasks, decisions, and insights are fully editable. Users can approve, modify, or reject any extracted item before it becomes permanent.",
  },
  {
    question: "How is my meeting data secured?",
    answer:
      "All data is encrypted in transit and at rest. Access is controlled through role-based permissions, and every action is logged for audit purposes. Raw audio is never stored in the database — only file paths are saved.",
  },
  {
    question: "What happens if a meeting is very long?",
    answer:
      "EchoTask handles meetings of any length. Audio is processed in segments, and the AI pipeline runs asynchronously in the background. You'll receive notifications when processing is complete.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-lg text-text-secondary">
            Everything you need to know about EchoTask.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <Accordion.Root type="single" collapsible className="space-y-3">
            {faqItems.map((item) => (
              <Accordion.Item
                key={item.question}
                value={item.question}
                className="rounded-xl border border-border-primary bg-surface-1 shadow-sm"
              >
                <Accordion.Header>
                  <Accordion.Trigger
                    className={cn(
                      "flex w-full items-center justify-between px-5 py-4 text-left",
                      "text-sm font-medium text-text-primary transition-colors",
                      "hover:text-accent-primary"
                    )}
                  >
                    {item.question}
                    <ChevronDown className="h-4 w-4 shrink-0 text-text-secondary transition-transform duration-200 group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <div className="px-5 pb-4 text-sm text-text-secondary leading-relaxed">
                    {item.answer}
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </div>
    </section>
  );
}
