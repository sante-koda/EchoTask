"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
  onConfirm: () => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  onConfirm,
  onCancel,
  isPending = false,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCancel();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmColors = {
    danger: "bg-error hover:bg-error/90 text-white",
    warning: "bg-warning hover:bg-warning/90 text-white",
    default: "bg-accent-primary hover:bg-accent-hover text-white",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onCancel} aria-hidden="true" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        className="relative z-50 w-full max-w-md rounded-lg border border-border-primary bg-surface-1 p-6 shadow-card mx-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-full ${
              variant === "danger" ? "bg-error-soft" : variant === "warning" ? "bg-warning-soft" : "bg-accent-soft"
            }`}>
              <AlertTriangle className={`h-4 w-4 ${
                variant === "danger" ? "text-error" : variant === "warning" ? "text-warning" : "text-accent-primary"
              }`} />
            </div>
            <h2 id="confirm-dialog-title" className="text-sm font-semibold text-text-primary">{title}</h2>
          </div>
          <button
            ref={cancelRef}
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-md p-2 text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-all duration-150"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p id="confirm-dialog-message" className="mt-2 text-sm text-text-secondary ml-12">{message}</p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isPending}>
            {cancelLabel}
          </Button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white transition-all duration-150 disabled:opacity-50 ${confirmColors[variant]}`}
          >
            {isPending && (
              <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
