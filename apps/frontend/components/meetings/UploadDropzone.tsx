"use client";

import { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { Upload, FileAudio, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadDropzoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
  error?: string | null;
}

const MAX_SIZE = 250 * 1024 * 1024;
const ACCEPTED_TYPES = {
  "audio/mpeg": [".mp3"],
  "audio/wav": [".wav"],
  "audio/wave": [".wav"],
  "audio/x-wav": [".wav"],
  "audio/mp4": [".m4a"],
  "audio/x-m4a": [".m4a"],
  "audio/webm": [".webm"],
  "video/mp4": [".mp4"],
  "video/webm": [".webm"],
};

export function UploadDropzone({ onFileSelected, disabled, error }: UploadDropzoneProps) {
  const [rejectReason, setRejectReason] = useState<string | null>(null);

  const onDrop = useCallback(
    (accepted: File[]) => {
      setRejectReason(null);
      if (accepted.length > 0) {
        onFileSelected(accepted[0]);
      }
    },
    [onFileSelected],
  );

  const onDropRejected = useCallback((rejections: FileRejection[]) => {
    const rejection = rejections[0];
    if (!rejection) return;
    const err = rejection.errors[0];
    if (err?.code === "file-too-large") {
      setRejectReason("File exceeds the 250 MB limit.");
    } else if (err?.code === "file-invalid-type") {
      setRejectReason("Unsupported format. Use mp3, wav, m4a, mp4, or webm.");
    } else {
      setRejectReason(err?.message ?? "Invalid file.");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    onDropRejected,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_SIZE,
    multiple: false,
    disabled,
  });

  const displayError = error ?? rejectReason;

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200",
        isDragActive && !isDragReject && "border-accent-primary bg-accent-soft/50 scale-[1.02]",
        isDragReject && "border-error bg-error/5",
        displayError ? "border-error bg-error/5" : "border-border-primary hover:border-accent-primary hover:bg-accent-soft/30",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-3">
        {isDragReject || displayError ? (
          <AlertCircle className="h-10 w-10 text-error" />
        ) : isDragActive ? (
          <FileAudio className="h-10 w-10 text-accent-primary" />
        ) : (
          <Upload className="h-10 w-10 text-text-secondary" />
        )}

        {isDragActive ? (
          <p className="text-sm font-medium text-accent-primary">Drop your audio file here</p>
        ) : (
          <>
            <p className="text-sm font-medium text-text-primary">
              <span className="text-accent-primary">Click to browse</span> or drag and drop
            </p>
            <p className="text-xs text-text-secondary">MP3, WAV, M4A, MP4, WebM (max 250 MB)</p>
          </>
        )}

        {displayError && (
          <p className="text-xs text-error font-medium">{displayError}</p>
        )}
      </div>
    </div>
  );
}
