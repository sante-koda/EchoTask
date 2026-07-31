export function TranscriptSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b border-border-primary pb-3">
        <div className="h-4 w-16 rounded-md bg-surface-2 animate-pulse" />
        <div className="h-4 w-20 rounded-md bg-surface-2 animate-pulse" />
        <div className="h-4 w-24 rounded-md bg-surface-2 animate-pulse" />
      </div>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex-shrink-0 w-14 pt-1">
            <div className="h-4 w-12 rounded-md bg-surface-2 animate-pulse" />
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="h-4 w-20 rounded-full bg-surface-2 animate-pulse" />
            </div>
            <div className="space-y-1">
              <div className="h-3.5 w-full rounded-md bg-surface-2 animate-pulse" />
              <div className="h-3.5 w-3/4 rounded-md bg-surface-2 animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
