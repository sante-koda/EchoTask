"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mic, Pause, Play, Square, RotateCcw, Upload, AlertCircle } from "lucide-react";
import { useAudioRecording } from "@/hooks/use-audio-recording";
import api from "@/lib/api";
import { getAccessToken } from "@/lib/token";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Meeting } from "@/types/meeting";
import type { ApiResponse } from "@/types/api";

interface LiveRecorderProps {
  meeting: Meeting;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function LiveRecorder({ meeting }: LiveRecorderProps) {
  const queryClient = useQueryClient();
  const {
    state,
    elapsedSeconds,
    formattedTime,
    audioBlob,
    audioFile,
    error: recordingError,
    start,
    pause,
    resume,
    stop,
    reset,
  } = useAudioRecording();

  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "completed" | "failed">("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const baseUrl = api.defaults.baseURL || "";
      const token = getAccessToken();

      return new Promise<ApiResponse<Meeting>>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${baseUrl}/api/meetings/${meeting.id}/upload/`);
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        xhr.withCredentials = true;
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setUploadProgress(Math.round((e.loaded * 100) / e.total));
          }
        };
        xhr.onload = () => {
          let data: ApiResponse<Meeting> | null = null;
          try { data = JSON.parse(xhr.responseText); } catch { /* fall through */ }
          if (xhr.status >= 200 && xhr.status < 300 && data) {
            resolve(data);
          } else {
            reject(new Error(data?.error?.message || "Upload failed."));
          }
        };
        xhr.onerror = () => reject(new Error("Upload failed. Please try again."));
        xhr.send(formData);
      });
    },
    onSuccess: () => {
      setUploadState("completed");
      toast.success("Recording uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["meeting", meeting.id] });
    },
    onError: (err: unknown) => {
      setUploadState("failed");
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setUploadError(msg);
      toast.error(msg);
    },
  });

  const handleUpload = useCallback(() => {
    if (!audioFile) return;
    setUploadState("uploading");
    setUploadProgress(0);
    setUploadError(null);
    uploadMutation.mutate(audioFile);
  }, [audioFile, uploadMutation]);

  const handleRerecord = useCallback(() => {
    reset();
    setUploadState("idle");
    setUploadProgress(0);
    setUploadError(null);
  }, [reset]);

  const hasFile = (meeting.upload_status === "uploaded" || meeting.processing_status !== "none") && meeting.processing_status !== "failed";

  if (hasFile && uploadState !== "uploading" && uploadState !== "failed") {
    return null;
  }

  return (
    <Card className="border-border-primary">
      <CardContent className="p-4 sm:p-6">
        <h3 className="font-sans text-base font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Mic className="h-4 w-4 text-accent-primary" />
          Record Meeting
        </h3>

        <AnimatePresence mode="wait">
          {/* IDLE / REQUESTING PERMISSION */}
          {(state === "idle" || state === "requesting_permission") && uploadState === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-4 py-6"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft">
                <Mic className="h-8 w-8 text-accent-primary" />
              </div>
              <p className="text-sm text-text-secondary text-center">
                Record directly from your browser. No file upload needed.
              </p>
              <Button
                onClick={start}
                disabled={state === "requesting_permission"}
                className="bg-accent-primary text-white hover:bg-accent-hover"
              >
                {state === "requesting_permission" ? (
                  <>Requesting microphone...</>
                ) : (
                  <>
                    <Mic className="mr-2 h-4 w-4" />
                    Start Recording
                  </>
                )}
              </Button>
            </motion.div>
          )}

          {/* RECORDING */}
          {state === "recording" && (
            <motion.div
              key="recording"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-4 py-6"
            >
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-error/10">
                  <Mic className="h-8 w-8 text-error" />
                </div>
                <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-error opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-error" />
                </span>
              </div>
              <p className="text-sm font-medium text-text-primary">Recording in progress</p>
              <p className="font-mono text-3xl font-bold tracking-wider text-text-primary">
                {formattedTime}
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={pause}>
                  <Pause className="mr-2 h-4 w-4" />
                  Pause
                </Button>
                <Button variant="secondary" className="text-error hover:bg-error/10" onClick={stop}>
                  <Square className="mr-2 h-4 w-4" />
                  Stop
                </Button>
              </div>
            </motion.div>
          )}

          {/* PAUSED */}
          {state === "paused" && (
            <motion.div
              key="paused"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-4 py-6"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/10">
                <Pause className="h-8 w-8 text-warning" />
              </div>
              <p className="text-sm font-medium text-text-primary">Recording paused</p>
              <p className="font-mono text-3xl font-bold tracking-wider text-text-secondary">
                {formattedTime}
              </p>
              <div className="flex gap-2">
                <Button onClick={resume} className="bg-accent-primary text-white hover:bg-accent-hover">
                  <Play className="mr-2 h-4 w-4" />
                  Resume
                </Button>
                <Button variant="secondary" className="text-error hover:bg-error/10" onClick={stop}>
                  <Square className="mr-2 h-4 w-4" />
                  Stop
                </Button>
              </div>
            </motion.div>
          )}

          {/* COMPLETED — local preview + upload */}
          {state === "completed" && audioBlob && uploadState === "idle" && (
            <motion.div
              key="completed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-4 py-6"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <Mic className="h-8 w-8 text-success" />
              </div>
              <p className="text-sm font-medium text-text-primary">Recording complete</p>
              <p className="text-xs text-text-secondary">
                Duration: {formatDuration(elapsedSeconds)} &middot; {(audioBlob.size / 1024).toFixed(0)} KB
              </p>

              <audio
                controls
                src={URL.createObjectURL(audioBlob)}
                className="w-full max-w-sm"
              >
                <track kind="captions" />
              </audio>

              <div className="flex gap-2">
                <Button variant="secondary" onClick={handleRerecord}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Re-record
                </Button>
                <Button onClick={handleUpload} className="bg-accent-primary text-white hover:bg-accent-hover">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Recording
                </Button>
              </div>
            </motion.div>
          )}

          {/* UPLOADING */}
          {uploadState === "uploading" && (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-4 py-6"
            >
              <div className="w-full max-w-sm space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Uploading...</span>
                  <span className="font-mono text-text-primary">{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
                  <motion.div
                    className="h-full rounded-full bg-accent-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* UPLOAD COMPLETED */}
          {uploadState === "completed" && (
            <motion.div
              key="upload-done"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-3 py-6"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
                <Upload className="h-6 w-6 text-success" />
              </div>
              <p className="text-sm font-medium text-text-primary">Upload complete</p>
              <p className="text-xs text-text-secondary">Processing will begin shortly</p>
            </motion.div>
          )}

          {/* UPLOAD FAILED */}
          {uploadState === "failed" && (
            <motion.div
              key="upload-failed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-3 py-6"
            >
              <AlertCircle className="h-10 w-10 text-error" />
              <p className="text-sm font-medium text-error">{uploadError || "Upload failed"}</p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={handleRerecord}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Re-record
                </Button>
                <Button onClick={handleUpload}>
                  <Upload className="mr-2 h-4 w-4" />
                  Retry Upload
                </Button>
              </div>
            </motion.div>
          )}

          {/* RECORDING ERROR */}
          {state === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-3 py-6"
            >
              <AlertCircle className="h-10 w-10 text-error" />
              <p className="text-sm font-medium text-error">{recordingError || "Recording failed"}</p>
              <Button variant="secondary" onClick={reset}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
