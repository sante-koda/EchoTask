import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PreferenceCardProps {
  children: ReactNode;
  className?: string;
}

export function PreferenceCard({ children, className }: PreferenceCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border-primary bg-surface-1 p-5 shadow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}
