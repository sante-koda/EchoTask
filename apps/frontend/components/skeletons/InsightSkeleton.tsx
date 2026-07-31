export function InsightSkeleton() {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-accent-primary/20 bg-accent-soft/30 p-4">
        <div className="h-4 w-24 rounded-md bg-surface-2 animate-pulse" />
        <div className="mt-2 space-y-1.5">
          <div className="h-3.5 w-full rounded-md bg-surface-2 animate-pulse" />
          <div className="h-3.5 w-5/6 rounded-md bg-surface-2 animate-pulse" />
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-surface-2 animate-pulse" />
      </div>
      <div className="rounded-lg border border-accent-primary/20 bg-accent-soft/30 p-4">
        <div className="h-4 w-20 rounded-md bg-surface-2 animate-pulse" />
        <div className="mt-2 space-y-1.5">
          <div className="h-3.5 w-full rounded-md bg-surface-2 animate-pulse" />
          <div className="h-3.5 w-4/5 rounded-md bg-surface-2 animate-pulse" />
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-surface-2 animate-pulse" />
      </div>
      <div className="rounded-lg border border-accent-primary/20 bg-accent-soft/30 p-4">
        <div className="h-4 w-16 rounded-md bg-surface-2 animate-pulse" />
        <div className="mt-2 space-y-1.5">
          <div className="h-3.5 w-full rounded-md bg-surface-2 animate-pulse" />
          <div className="h-3.5 w-2/3 rounded-md bg-surface-2 animate-pulse" />
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-surface-2 animate-pulse" />
      </div>
    </div>
  );
}
