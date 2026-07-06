"use client";

import { sampleTranscript } from "./sample-data";

export function TranscriptMockup() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">Transcript</h3>
        <span className="text-[10px] text-text-secondary">{sampleTranscript.length} lines</span>
      </div>
      <div className="space-y-2">
        {sampleTranscript.map((entry, i) => (
          <div key={i} className="rounded-lg bg-bg-secondary p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-accent-primary">{entry.speaker}</span>
              <span className="text-[9px] text-text-secondary">{entry.time}</span>
            </div>
            <p className="mt-0.5 text-[11px] text-text-primary">{entry.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
