import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MockupSectionProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
}

export function MockupSection({ children, className, title, subtitle }: MockupSectionProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {(title || subtitle) && (
        <div className="space-y-1">
          {title && (
            <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
          )}
          {subtitle && (
            <p className="text-xs text-text-secondary">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
