"use client";

import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
  onSeek: (time: number) => void;
}

function formatTime(seconds: number): string {
  if (!seconds || !isFinite(seconds)) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function PlaybackControls({
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onSkipBack,
  onSkipForward,
  onSeek,
}: PlaybackControlsProps) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onSkipBack}
        className="rounded-md p-1.5 text-text-secondary hover:bg-surface-2 hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
        aria-label="Skip back 10 seconds"
      >
        <SkipBack className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={onPlayPause}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-primary text-white hover:bg-accent-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
      </button>

      <button
        type="button"
        onClick={onSkipForward}
        className="rounded-md p-1.5 text-text-secondary hover:bg-surface-2 hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
        aria-label="Skip forward 10 seconds"
      >
        <SkipForward className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-xs font-mono text-text-secondary tabular-nums whitespace-nowrap">
          {formatTime(currentTime)}
        </span>
        <div
          className="flex-1 h-1.5 rounded-full bg-surface-2 cursor-pointer relative"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const ratio = x / rect.width;
            onSeek(ratio * duration);
          }}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={currentTime}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") onSkipForward();
            if (e.key === "ArrowLeft") onSkipBack();
          }}
        >
          <div
            className={cn(
              "h-full rounded-full bg-accent-primary transition-[width] duration-100",
            )}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <span className="text-xs font-mono text-text-secondary tabular-nums whitespace-nowrap">
          {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
