"use client";

import { Check, X } from "lucide-react";

const comparisonData = [
  { feature: "Automatic transcription", traditional: false, echotask: true },
  { feature: "AI task extraction", traditional: false, echotask: true },
  { feature: "Decision tracking", traditional: false, echotask: true },
  { feature: "Risk detection", traditional: false, echotask: true },
  { feature: "Transcript-linked tasks", traditional: false, echotask: true },
  { feature: "Meeting search", traditional: false, echotask: true },
  { feature: "Manual note-taking", traditional: true, echotask: false },
  { feature: "Post-meeting data entry", traditional: true, echotask: false },
];

export function WhyEchoTaskSection() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">
            Why EchoTask?
          </h2>
          <p className="mt-4 text-lg text-text-secondary">
            Traditional meeting workflows are broken. EchoTask fixes them.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-xl border border-border-primary shadow-sm">
          <div className="grid grid-cols-3 border-b border-border-primary bg-bg-secondary">
            <div className="p-4 text-sm font-semibold text-text-primary sm:p-5">
              Feature
            </div>
            <div className="p-4 text-center text-sm font-semibold text-text-secondary sm:p-5">
              Traditional Workflow
            </div>
            <div className="p-4 text-center text-sm font-semibold text-accent-primary sm:p-5">
              EchoTask
            </div>
          </div>
          {comparisonData.map((row, i) => (
            <div
              key={row.feature}
              className={`grid grid-cols-3 ${
                i < comparisonData.length - 1 ? "border-b border-border-primary" : ""
              }`}
            >
              <div className="p-4 text-sm text-text-primary sm:p-5">
                {row.feature}
              </div>
              <div className="flex items-center justify-center p-4 sm:p-5">
                {row.traditional ? (
                  <X className="h-5 w-5 text-error" />
                ) : (
                  <Check className="h-5 w-5 text-text-secondary" />
                )}
              </div>
              <div className="flex items-center justify-center p-4 sm:p-5">
                {row.echotask ? (
                  <Check className="h-5 w-5 text-success" />
                ) : (
                  <X className="h-5 w-5 text-error" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
