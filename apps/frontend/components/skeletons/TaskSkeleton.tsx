export function TaskSkeleton() {
  return (
    <div className="rounded-lg border border-border-primary bg-surface-1 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="h-5 w-2/3 rounded-md bg-surface-2 animate-pulse" />
          <div className="h-4 w-full rounded-md bg-surface-2 animate-pulse" />
        </div>
        <div className="h-6 w-20 rounded-full bg-surface-2 animate-pulse" />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-4 w-24 rounded-md bg-surface-2 animate-pulse" />
        <div className="h-4 w-16 rounded-md bg-surface-2 animate-pulse" />
      </div>
      <div className="mt-3 h-1.5 w-full rounded-full bg-surface-2 animate-pulse" />
    </div>
  );
}

export function TaskSkeletonList({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <TaskSkeleton key={i} />
      ))}
    </div>
  );
}
