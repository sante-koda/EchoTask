import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  highlighted?: boolean;
}

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  trend = "neutral",
  highlighted = false,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "transition-shadow hover:shadow-md",
        highlighted && "bg-gradient-primary text-white"
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p
              className={cn(
                "text-sm font-medium",
                highlighted ? "text-white/80" : "text-text-secondary"
              )}
            >
              {label}
            </p>
            <p
              className={cn(
                "mt-2 font-display text-4xl font-bold",
                highlighted ? "text-white" : "text-text-primary"
              )}
            >
              {value}
            </p>
          </div>
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-radius-md",
              highlighted ? "bg-white/20" : "bg-accent-soft"
            )}
          >
            <Icon
              className={cn(
                "h-5 w-5",
                highlighted ? "text-white" : "text-accent-primary"
              )}
            />
          </div>
        </div>
        {change && (
          <div className="mt-3 flex items-center gap-1.5">
            <span
              className={cn(
                "text-sm",
                highlighted ? "text-white/80" : "text-text-secondary"
              )}
            >
              {change}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
