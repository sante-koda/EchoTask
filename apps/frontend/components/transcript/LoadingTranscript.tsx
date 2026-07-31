"use client";

export function LoadingTranscript() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border-primary bg-surface-1 p-4 space-y-2"
        >
          <div className="flex items-center gap-2">
            <div className="h-4 w-16 rounded bg-surface-2 animate-pulse" />
            <div className="h-4 w-20 rounded bg-surface-2 animate-pulse" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded bg-surface-2 animate-pulse" />
            <div className="h-3 w-3/4 rounded bg-surface-2 animate-pulse" />
            <div className="h-3 w-1/2 rounded bg-surface-2 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
