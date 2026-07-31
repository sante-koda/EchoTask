"use client";

import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingState({ message, className = "", size = "md" }: LoadingStateProps) {
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-5 w-5";

  return (
    <div className={`flex flex-col items-center justify-center py-16 ${className}`}>
      <Loader2 className={`${iconSize} animate-spin text-accent-primary`} />
      {message && (
        <p className="mt-2 text-sm text-text-secondary">{message}</p>
      )}
    </div>
  );
}

export function FormSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-6 w-48 rounded-md bg-surface-2 animate-pulse" />
        <div className="mt-1 h-4 w-64 rounded-md bg-surface-2 animate-pulse" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-lg border border-border-primary p-5">
          <div className="h-4 w-1/3 rounded-md bg-surface-2 animate-pulse" />
          <div className="mt-3 h-10 w-full rounded-md bg-surface-2 animate-pulse" />
        </div>
      ))}
      <div className="h-10 w-28 rounded-full bg-surface-2 animate-pulse" />
    </div>
  );
}
