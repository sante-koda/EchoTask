"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Pause, Square } from "lucide-react";

interface LiveRecordingCardProps {
  isRecording?: boolean;
  onStart?: () => void;
  onPause?: () => void;
  onStop?: () => void;
}

export function LiveRecordingCard({
  isRecording = false,
  onStart,
  onPause,
  onStop,
}: LiveRecordingCardProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isRecording) {
      setElapsed(0);
      return;
    }
    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <Card
      className="border-0 text-white"
      style={{ backgroundColor: "#1E1B2E" }}
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                <Mic className="h-5 w-5 text-white" />
              </div>
              {isRecording && (
                <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EB5757] opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-[#EB5757]" />
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-white">
                {isRecording ? "Recording" : "Live Recording"}
              </p>
              <p className="text-xs text-white/60">
                {isRecording ? "In progress" : "No active recording"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isRecording ? (
              <>
                <span className="font-mono text-2xl font-bold tracking-wider text-white">
                  {formatTime(elapsed)}
                </span>
                <div className="ml-2 flex gap-1.5">
                  <Button
                    size="icon"
                    variant="secondary"
                    className="h-8 w-8 bg-white/10 text-white hover:bg-white/20"
                    onClick={onPause}
                  >
                    <Pause className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="icon"
                    className="h-8 w-8 border-error/30 bg-error/10 text-error hover:bg-error/20"
                    onClick={onStop}
                  >
                    <Square className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Button
                className="bg-accent-primary text-white hover:bg-accent-hover"
                onClick={onStart}
              >
                <Mic className="mr-2 h-4 w-4" />
                Start Recording
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
