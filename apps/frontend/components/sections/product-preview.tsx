"use client";

import { BrowserFrame } from "@/components/mockups/browser-frame";
import { DashboardMockup } from "@/components/mockups/dashboard-mockup";
import { MeetingMockup } from "@/components/mockups/meeting-mockup";
import { TranscriptMockup } from "@/components/mockups/transcript-mockup";
import { AIInsightsMockup } from "@/components/mockups/ai-insights-mockup";
import { TaskBoardMockup } from "@/components/mockups/task-board-mockup";
import { NotificationMockup } from "@/components/mockups/notification-mockup";

export function ProductPreviewSection() {
  return (
    <section id="product-preview" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">
            See EchoTask in action
          </h2>
          <p className="mt-4 text-lg text-text-secondary">
            A command center for your meetings. Every insight, task, and decision
            at your fingertips.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <BrowserFrame url="app.echotask.io/dashboard">
              <DashboardMockup />
            </BrowserFrame>
            <BrowserFrame url="app.echotask.io/meetings/q4-planning">
              <MeetingMockup />
            </BrowserFrame>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <BrowserFrame url="app.echotask.io/meetings/q4-planning/transcript">
              <TranscriptMockup />
            </BrowserFrame>
            <BrowserFrame url="app.echotask.io/meetings/q4-planning/insights">
              <AIInsightsMockup />
            </BrowserFrame>
            <div className="space-y-6">
              <BrowserFrame url="app.echotask.io/tasks">
                <TaskBoardMockup />
              </BrowserFrame>
              <BrowserFrame url="app.echotask.io/notifications">
                <NotificationMockup />
              </BrowserFrame>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
