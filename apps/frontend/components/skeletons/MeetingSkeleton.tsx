export function MeetingSkeleton() {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-5 shadow-sm">
      <div className="h-5 w-3/4 rounded-md bg-surface-2 animate-pulse" />
      <div className="mt-2 h-4 w-full rounded-md bg-surface-2 animate-pulse" />
      <div className="mt-4 flex gap-2">
        <div className="h-5 w-16 rounded-full bg-surface-2 animate-pulse" />
        <div className="h-5 w-16 rounded-full bg-surface-2 animate-pulse" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3.5 w-1/2 rounded-md bg-surface-2 animate-pulse" />
        <div className="h-3.5 w-2/3 rounded-md bg-surface-2 animate-pulse" />
        <div className="h-3.5 w-1/3 rounded-md bg-surface-2 animate-pulse" />
      </div>
      <div className="mt-4 h-9 w-full rounded-md bg-surface-2 animate-pulse" />
    </div>
  );
}

export function MeetingSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <MeetingSkeleton key={i} />
      ))}
    </div>
  );
}
