import { cn } from "@/lib/utils";

interface IntegrationStatusProps {
  connected: boolean;
  className?: string;
}

export function IntegrationStatus({ connected, className }: IntegrationStatusProps) {
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-xs",
        connected ? "text-success" : "text-text-secondary",
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          connected ? "bg-success" : "bg-text-secondary",
        )}
      />
      {connected ? "Connected" : "Not Connected"}
    </span>
  );
}
