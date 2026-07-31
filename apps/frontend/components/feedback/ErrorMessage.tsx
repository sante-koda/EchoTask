"use client";

import { RefreshCw } from "lucide-react";

interface ErrorMessageProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorMessage({
  title = "Something went wrong",
  message = "Please try again.",
  onRetry,
  className = "",
}: ErrorMessageProps) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-lg border border-border-primary bg-surface-1 p-10 ${className}`}>
      <RefreshCw className="h-8 w-8 text-text-secondary" />
      <h3 className="mt-3 text-sm font-semibold text-text-primary">{title}</h3>
      <p className="mt-1 text-sm text-text-secondary">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 rounded-full border border-border-primary bg-surface-1 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-2 transition-all duration-150"
        >
          <RefreshCw className="mr-1.5 inline h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
