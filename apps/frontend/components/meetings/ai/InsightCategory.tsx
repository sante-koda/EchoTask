"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface InsightCategoryProps {
  title: string;
  icon: ReactNode;
  count: number;
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
}

export function InsightCategory({
  title,
  icon,
  count,
  children,
  className,
  defaultOpen = true,
}: InsightCategoryProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2">
        <div className="text-accent-primary">{icon}</div>
        <h4 className="font-sans text-sm font-semibold text-text-primary">
          {title}
        </h4>
        <span className="inline-flex items-center justify-center rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-secondary">
          {count}
        </span>
      </div>
      {count > 0 && (
        <div className="space-y-2">
          {children}
        </div>
      )}
      {count === 0 && defaultOpen !== false && (
        <p className="text-xs text-text-secondary italic">None identified</p>
      )}
    </div>
  );
}
