"use client";

import { Mic, Users, Clock } from "lucide-react";
import { sampleMeeting } from "./sample-data";
import { MockupCard } from "./mockup-card";

export function MeetingMockup() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">{sampleMeeting.title}</h3>
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent-primary">
          Processing
        </span>
      </div>
      <div className="flex items-center gap-4 text-[10px] text-text-secondary">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {sampleMeeting.duration}
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          {sampleMeeting.participants.length} participants
        </span>
        <span className="flex items-center gap-1">
          <Mic className="h-3 w-3" />
          Recording
        </span>
      </div>
      <MockupCard>
        <span className="text-[10px] font-medium text-text-secondary">Participants</span>
        <div className="mt-1 flex flex-wrap gap-1">
          {sampleMeeting.participants.map((p) => (
            <span
              key={p}
              className="rounded-md bg-accent-soft px-2 py-0.5 text-[10px] text-accent-primary"
            >
              {p}
            </span>
          ))}
        </div>
      </MockupCard>
    </div>
  );
}
