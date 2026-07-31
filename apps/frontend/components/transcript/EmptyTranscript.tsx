"use client";

import { FileText } from "lucide-react";

interface EmptyTranscriptProps {
  message?: string;
}

export function EmptyTranscript({
  message = "No transcript available for this meeting.",
}: EmptyTranscriptProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary border-dashed bg-surface-1 p-12">
      <FileText className="h-10 w-10 text-text-secondary" />
      <h3 className="mt-4 text-sm font-semibold text-text-primary">No Transcript</h3>
      <p className="mt-1 text-xs text-text-secondary text-center max-w-xs">{message}</p>
    </div>
  );
}
