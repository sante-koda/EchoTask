"use client";

import {
  Mic,
  Upload,
  Search,
  Bell,
  Users,
  Shield,
  Zap,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: Mic,
    title: "Live Recording",
    description:
      "Record meetings directly within EchoTask with automatic noise filtering and speaker detection.",
  },
  {
    icon: Upload,
    title: "File Upload",
    description:
      "Upload existing audio or video files for processing. Batch processing supported.",
  },
  {
    icon: Zap,
    title: "Real-time Processing",
    description:
      "Get transcripts and AI analysis within minutes of meeting completion, not hours.",
  },
  {
    icon: Search,
    title: "Full-text Search",
    description:
      "Search across all meetings, transcripts, tasks, and decisions in milliseconds.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Automatic task assignment alerts, deadline reminders, and meeting summaries delivered to your inbox.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Share meetings with team members, assign tasks, and track collective progress.",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description:
      "Role-based access control, encrypted storage, and comprehensive audit logging.",
  },
  {
    icon: BarChart3,
    title: "Meeting Analytics",
    description:
      "Understand meeting patterns, track action item completion rates, and measure team productivity.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">
            Everything you need to execute
          </h2>
          <p className="mt-4 text-lg text-text-secondary">
            From capture to execution, EchoTask provides the complete toolkit for
            meeting accountability.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-xl border border-border-primary bg-surface-1 p-6 shadow-sm transition-all duration-200 hover:shadow-md hover:border-border-strong"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent-primary transition-colors group-hover:bg-accent-primary group-hover:text-white">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-text-primary">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
