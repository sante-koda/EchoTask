"use client";

import { motion } from "framer-motion";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadProgressProps {
  progress: number;
  status: "uploading" | "completed" | "failed";
  fileName?: string;
  error?: string | null;
}

export function UploadProgress({ progress, status, fileName, error }: UploadProgressProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border-primary bg-surface-1 p-5"
    >
      <div className="flex items-center gap-3">
        {status === "uploading" && (
          <Loader2 className="h-6 w-6 animate-spin text-accent-primary" />
        )}
        {status === "completed" && (
          <CheckCircle2 className="h-6 w-6 text-success" />
        )}
        {status === "failed" && (
          <XCircle className="h-6 w-6 text-error" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-primary">
            {status === "uploading" && "Uploading..."}
            {status === "completed" && "Upload complete"}
            {status === "failed" && "Upload failed"}
          </p>
          {fileName && (
            <p className="text-xs text-text-secondary truncate mt-0.5">{fileName}</p>
          )}
          {error && (
            <p className="text-xs text-error mt-0.5">{error}</p>
          )}
        </div>
      </div>

      {status === "uploading" && (
        <div className="mt-3 h-2 w-full rounded-full bg-surface-2 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-accent-primary to-accent-hover"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>
      )}

      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-text-secondary">
          {status === "uploading" && `${Math.round(progress)}%`}
          {status === "completed" && "100%"}
          {status === "failed" && "0%"}
        </span>
        {status === "completed" && (
          <span className="text-xs text-success font-medium">Done</span>
        )}
      </div>
    </motion.div>
  );
}
