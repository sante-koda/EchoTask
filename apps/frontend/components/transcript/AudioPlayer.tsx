"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { PlaybackControls } from "./PlaybackControls";
import { Headphones } from "lucide-react";

interface AudioPlayerProps {
  audioUrl: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  seekTo: number | null;
  onPlay: () => void;
  onPause: () => void;
  onProgress: (time: number) => void;
  onDuration: (duration: number) => void;
  onPlayPause: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
  onSeek: (time: number) => void;
}

export function AudioPlayer({
  audioUrl,
  isPlaying,
  currentTime,
  duration,
  seekTo,
  onPlay,
  onPause,
  onProgress,
  onDuration,
  onPlayPause,
  onSkipBack,
  onSkipForward,
  onSeek,
}: AudioPlayerProps) {
  const playerRef = useRef<{ seekTo: (s: number) => void } | null>(null);
  const [Player, setPlayer] = useState<React.ElementType | null>(null);

  useEffect(() => {
    import("react-player").then((mod) => setPlayer(() => mod.default));
  }, []);

  useEffect(() => {
    if (seekTo !== null && playerRef.current) {
      playerRef.current.seekTo(seekTo);
    }
  }, [seekTo]);

  const handleProgress = useCallback(
    (state: { playedSeconds: number }) => onProgress(state.playedSeconds),
    [onProgress],
  );

  const handleDuration = useCallback(
    (duration: number) => onDuration(duration),
    [onDuration],
  );

  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-4">
      <div className="flex items-center gap-3 mb-3">
        <Headphones className="h-5 w-5 text-accent-primary" />
        <span className="text-sm font-semibold text-text-primary">Audio Player</span>
      </div>

      {Player && (
        <div className="hidden">
          <Player
            ref={playerRef}
            url={audioUrl}
            playing={isPlaying}
            onPlay={onPlay}
            onPause={onPause}
            onProgress={handleProgress}
            onDuration={handleDuration}
            width="0"
            height="0"
            controls={false}
          />
        </div>
      )}

      <PlaybackControls
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        onPlayPause={onPlayPause}
        onSkipBack={onSkipBack}
        onSkipForward={onSkipForward}
        onSeek={onSeek}
      />
    </div>
  );
}