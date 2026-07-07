"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import api from "@/lib/api";
import type { Meeting, ProcessingStatus } from "@/types/meeting";
import type { ApiResponse } from "@/types/auth";
import { UploadDropzone } from "./UploadDropzone";
import { UploadProgress } from "./UploadProgress";
import { FileInformation } from "./FileInformation";
import { ProcessingTimeline } from "./ProcessingTimeline";
import { ProcessingStatusBadge } from "./ProcessingStatusBadge";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface AudioUploadCardProps {
  meeting: Meeting;
}

export function AudioUploadCard({ meeting }: AudioUploadCardProps) {
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "completed" | "failed">("idle");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const hasFile = (meeting.upload_status === "uploaded" || meeting.processing_status !== "none") && meeting.processing_status !== "failed";

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post<ApiResponse<Meeting>>(
        `/api/meetings/${meeting.id}/upload/`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (e) => {
            if (e.total) {
              setUploadProgress(Math.round((e.loaded * 100) / e.total));
            }
          },
        },
      );
      return res.data;
    },
    onSuccess: () => {
      setUploadState("completed");
      toast.success("File uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["meeting", meeting.id] });
    },
    onError: (err: unknown) => {
      setUploadState("failed");
      if (axios.isAxiosError(err) && err.response?.data?.error?.message) {
        setUploadError(err.response.data.error.message);
        toast.error(err.response.data.error.message);
      } else {
        const msg = "Upload failed. Please try again.";
        setUploadError(msg);
        toast.error(msg);
      }
    },
  });

  const handleFileSelected = useCallback(
    (file: File) => {
      setUploadState("uploading");
      setUploadProgress(0);
      setUploadError(null);
      uploadMutation.mutate(file);
    },
    [uploadMutation],
  );

  const handleRetry = useCallback(() => {
    setUploadState("idle");
    setUploadError(null);
    setUploadProgress(0);
  }, []);

  if (hasFile && uploadState !== "uploading" && uploadState !== "failed") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-text-primary">Audio Recording</h3>
          <ProcessingStatusBadge status={meeting.processing_status} />
        </div>

        {meeting.original_filename && (
          <FileInformation
            filename={meeting.original_filename}
            mimeType={meeting.mime_type}
            fileSize={meeting.file_size ?? 0}
            durationSeconds={meeting.duration_seconds}
          />
        )}

        <ProcessingTimeline status={meeting.processing_status} lastProcessingStage={meeting.last_processing_stage} />

        {meeting.processing_error && (
          <div className="rounded-lg border border-error/30 bg-error/5 p-3">
            <p className="text-xs text-error">{meeting.processing_error}</p>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-display text-base font-semibold text-text-primary">Upload Audio</h3>

      <AnimatePresence mode="wait">
        {uploadState === "idle" && (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <UploadDropzone
              onFileSelected={handleFileSelected}
              disabled={uploadMutation.isPending}
            />
          </motion.div>
        )}

        {uploadState === "uploading" && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <UploadProgress
              progress={uploadProgress}
              status="uploading"
              fileName={uploadMutation.variables?.name}
            />
          </motion.div>
        )}

        {uploadState === "completed" && (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <UploadProgress progress={100} status="completed" />
          </motion.div>
        )}

        {uploadState === "failed" && (
          <motion.div
            key="failed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <UploadProgress
              progress={0}
              status="failed"
              error={uploadError ?? undefined}
            />
            <Button variant="secondary" size="sm" onClick={handleRetry}>
              <RefreshCw className="h-4 w-4" />
              Retry Upload
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
