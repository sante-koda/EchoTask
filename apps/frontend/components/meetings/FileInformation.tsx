"use client";

import { FileAudio, HardDrive, Clock, FileType } from "lucide-react";

interface FileInformationProps {
  filename: string;
  mimeType: string;
  fileSize: number;
  durationSeconds: number | null;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "Unknown";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

export function FileInformation({ filename, mimeType, fileSize, durationSeconds }: FileInformationProps) {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-5">
      <h4 className="mb-3 text-sm font-semibold text-text-primary">File Information</h4>
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <FileAudio className="h-4 w-4 text-text-secondary flex-shrink-0" />
          <span className="text-sm text-text-primary truncate">{filename}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <FileType className="h-4 w-4 text-text-secondary flex-shrink-0" />
          <span className="text-sm text-text-secondary">{mimeType}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <HardDrive className="h-4 w-4 text-text-secondary flex-shrink-0" />
          <span className="text-sm text-text-secondary">{formatSize(fileSize)}</span>
        </div>
        {durationSeconds && (
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-text-secondary flex-shrink-0" />
            <span className="text-sm text-text-secondary">{formatDuration(durationSeconds)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
