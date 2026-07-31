"use client";

import { Toaster as SonnerToaster } from "sonner";

export function ToastProvider() {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      closeButton
      theme="system"
    />
  );
}

export { toast } from "sonner";
