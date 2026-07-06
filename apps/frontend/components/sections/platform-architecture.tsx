"use client";

import { Music, FileText, Brain, Database, Bell, ArrowDown } from "lucide-react";

const stages = [
  {
    icon: Music,
    title: "Audio Ingestion",
    description: "Live recording or file upload",
    color: "from-[#2F6BFF] to-[#4C8DFF]",
  },
  {
    icon: FileText,
    title: "Transcription",
    description: "Whisper speech-to-text processing",
    color: "from-[#4C8DFF] to-[#7AA7FF]",
  },
  {
    icon: Brain,
    title: "AI Analysis",
    description: "Gemini intelligence extraction",
    color: "from-[#7AA7FF] to-[#4C8DFF]",
  },
  {
    icon: Database,
    title: "Storage",
    description: "PostgreSQL structured data",
    color: "from-[#1FA971] to-[#2EE59D]",
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Alerts and task assignments",
    color: "from-[#2F6BFF] to-[#4C8DFF]",
  },
];

export function PlatformArchitectureSection() {
  return (
    <section id="architecture" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">
            Platform Architecture
          </h2>
          <p className="mt-4 text-lg text-text-secondary">
            A modern, asynchronous processing pipeline built for reliability and
            scale.
          </p>
        </div>

        <div className="mt-16 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
          {stages.map((stage, i) => (
            <div key={stage.title} className="flex flex-col items-center sm:flex-row">
              <div className="group flex flex-col items-center">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${stage.color} shadow-lg transition-transform duration-200 group-hover:scale-105`}
                >
                  <stage.icon className="h-7 w-7 text-white" />
                </div>
                <p className="mt-3 text-center text-xs font-medium text-text-primary">
                  {stage.title}
                </p>
                <p className="text-center text-[10px] text-text-secondary">
                  {stage.description}
                </p>
              </div>
              {i < stages.length - 1 && (
                <div className="flex items-center py-2 sm:px-3 sm:py-0">
                  <ArrowDown className="h-4 w-4 rotate-0 text-text-secondary sm:rotate-[-90deg]" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
