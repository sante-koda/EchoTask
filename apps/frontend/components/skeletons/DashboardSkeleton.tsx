export function DashboardStatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border-primary bg-surface-1 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="h-5 w-5 rounded-md bg-surface-2 animate-pulse" />
            <div className="h-3.5 w-10 rounded-md bg-surface-2 animate-pulse" />
          </div>
          <div className="mt-3 h-8 w-16 rounded-md bg-surface-2 animate-pulse" />
          <div className="mt-0.5 h-3.5 w-20 rounded-md bg-surface-2 animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function DashboardListSkeleton() {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-border-primary pb-3">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-md bg-surface-2 animate-pulse" />
          <div className="h-4 w-32 rounded-md bg-surface-2 animate-pulse" />
        </div>
      </div>
      <div className="divide-y divide-border-primary">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between py-3">
            <div className="space-y-1">
              <div className="h-4 w-40 rounded-md bg-surface-2 animate-pulse" />
              <div className="h-3 w-24 rounded-md bg-surface-2 animate-pulse" />
            </div>
            <div className="h-3 w-16 rounded-md bg-surface-2 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-64 rounded-md bg-surface-2 animate-pulse" />
        <div className="mt-1 h-4 w-48 rounded-md bg-surface-2 animate-pulse" />
      </div>
      <DashboardStatsSkeleton />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <DashboardListSkeleton />
          <DashboardListSkeleton />
        </div>
        <div className="space-y-6">
          <DashboardListSkeleton />
          <DashboardListSkeleton />
        </div>
      </div>
    </div>
  );
}
