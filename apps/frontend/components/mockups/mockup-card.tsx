import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MockupCardProps {
  children: ReactNode;
  className?: string;
  highlighted?: boolean;
}

export function MockupCard({ children, className, highlighted }: MockupCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-surface-1 p-4 shadow-sm",
        highlighted
          ? "border-accent-primary/30 ring-1 ring-accent-primary/20"
          : "border-border-primary",
        className
      )}
    >
      {children}
    </div>
  );
}
