import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BrowserFrameProps {
  children: ReactNode;
  className?: string;
  url?: string;
}

export function BrowserFrame({ children, className, url }: BrowserFrameProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border-primary bg-surface-1 shadow-lg",
        className
      )}
    >
      <div className="flex items-center gap-2 border-b border-border-primary bg-bg-secondary px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-error/80" />
          <div className="h-3 w-3 rounded-full bg-warning/80" />
          <div className="h-3 w-3 rounded-full bg-success/80" />
        </div>
        {url && (
          <div className="mx-auto max-w-[60%] truncate rounded-md bg-surface-1 px-3 py-1 text-[11px] text-text-secondary border border-border-primary">
            {url}
          </div>
        )}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}
