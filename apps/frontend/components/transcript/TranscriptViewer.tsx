"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { ApiResponse } from "@/types/api";
import type { Meeting, Transcript, TranscriptSegment } from "@/types/meeting";
import { TranscriptTimeline } from "./TranscriptTimeline";
import { TranscriptStatistics } from "./TranscriptStatistics";
import { TranscriptToolbar } from "./TranscriptToolbar";
import { AudioPlayer } from "./AudioPlayer";
import { EmptyTranscript } from "./EmptyTranscript";
import { LoadingTranscript } from "./LoadingTranscript";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TranscriptViewerProps {
  meeting: Meeting;
}

function getAudioUrl(meeting: Meeting): string | null {
  if (!meeting.storage_path) return null;
  const base = api.defaults.baseURL || "http://localhost:8000";
  return `${base}/media/${meeting.storage_path}`;
}

export function TranscriptViewer({ meeting }: TranscriptViewerProps) {
  const audioUrl = useMemo(() => getAudioUrl(meeting), [meeting]);

  const {
    data: transcriptResponse,
    isLoading: transcriptLoading,
    isError: transcriptError,
    refetch: refetchTranscript,
  } = useQuery({
    queryKey: ["transcript", meeting.id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Transcript>>(
        `/api/meetings/${meeting.id}/transcript/`,
      );
      return res.data;
    },
    enabled: !!meeting.id,
    retry: 2,
  });

  const {
    data: segmentsResponse,
    isLoading: segmentsLoading,
    isError: segmentsError,
    refetch: refetchSegments,
  } = useQuery({
    queryKey: ["transcript-segments", meeting.id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<TranscriptSegment[]>>(
        `/api/meetings/${meeting.id}/transcript/segments/`,
      );
      return res.data;
    },
    enabled: !!meeting.id,
    retry: 2,
  });

  const transcript = transcriptResponse?.data;
  const segments = segmentsResponse?.data ?? [];

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [seekTo, setSeekTo] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);

  const activeSegmentIndex = useMemo(() => {
    if (!segments.length || !isPlaying) return null;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      if (currentTime >= s.start_time && currentTime < s.end_time) {
        return i;
      }
    }
    if (currentTime >= (segments[segments.length - 1]?.end_time ?? 0)) {
      return segments.length - 1;
    }
    return null;
  }, [currentTime, isPlaying, segments]);

  const searchMatches = useMemo(() => {
    if (!searchQuery || !segments.length) return [];
    const q = searchQuery.toLowerCase();
    return segments
      .map((s, i) => (s.text.toLowerCase().includes(q) ? i : -1))
      .filter((i) => i !== -1);
  }, [searchQuery, segments]);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((p) => !p);
  }, []);

  const handleSkipBack = useCallback(() => {
    const newTime = Math.max(0, currentTime - 10);
    setSeekTo(newTime);
    setCurrentTime(newTime);
  }, [currentTime]);

  const handleSkipForward = useCallback(() => {
    const newTime = Math.min(duration, currentTime + 10);
    setSeekTo(newTime);
    setCurrentTime(newTime);
  }, [currentTime, duration]);

  const handleSeek = useCallback((time: number) => {
    setSeekTo(time);
    setCurrentTime(time);
  }, []);

  const handleTimestampClick = useCallback(
    (startTime: number) => {
      setIsPlaying(true);
      setSeekTo(startTime);
      setCurrentTime(startTime);
    },
    [],
  );

  const handleProgress = useCallback((time: number) => {
    setCurrentTime(time);
    setSeekTo(null);
  }, []);

  const handleDuration = useCallback((d: number) => {
    setDuration(d);
  }, []);

  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentMatchIndex(0);
  }, []);

  const goToNextMatch = useCallback(() => {
    if (searchMatches.length === 0) return;
    const next = (currentMatchIndex + 1) % searchMatches.length;
    setCurrentMatchIndex(next);
    const el = document.getElementById(`segment-${searchMatches[next]}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [searchMatches, currentMatchIndex]);

  const goToPrevMatch = useCallback(() => {
    if (searchMatches.length === 0) return;
    const prev =
      (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
    setCurrentMatchIndex(prev);
    const el = document.getElementById(`segment-${searchMatches[prev]}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [searchMatches, currentMatchIndex]);

  if (transcriptLoading || segmentsLoading) {
    return <LoadingTranscript />;
  }

  if (transcriptError || segmentsError) {
    const isNoTranscript =
      transcriptResponse?.error?.code === "no_transcript" ||
      segmentsResponse?.error?.code === "no_transcript";
    if (isNoTranscript) {
      return <EmptyTranscript />;
    }
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
        <AlertCircle className="h-10 w-10 text-text-secondary" />
        <h3 className="mt-4 text-sm font-semibold text-text-primary">
          Failed to load transcript
        </h3>
        <p className="mt-1 text-xs text-text-secondary text-center max-w-xs">
          Something went wrong while loading the transcript data.
        </p>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => {
            refetchTranscript();
            refetchSegments();
          }}
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  if (!transcript || !segments.length) {
    return <EmptyTranscript />;
  }

  return (
    <div className="space-y-4">
      {audioUrl && (
        <div className="sticky top-0 z-10">
          <AudioPlayer
            audioUrl={audioUrl}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            seekTo={seekTo}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onProgress={handleProgress}
            onDuration={handleDuration}
            onPlayPause={handlePlayPause}
            onSkipBack={handleSkipBack}
            onSkipForward={handleSkipForward}
            onSeek={handleSeek}
          />
        </div>
      )}

      <TranscriptStatistics
        transcript={transcript}
        segmentCount={segments.length}
      />

      <TranscriptToolbar
        searchQuery={searchQuery}
        onSearchQueryChange={handleSearchQueryChange}
        searchMatchCount={searchMatches.length}
        currentMatchIndex={currentMatchIndex}
        onNextMatch={goToNextMatch}
        onPrevMatch={goToPrevMatch}
      />

      <TranscriptTimeline
        segments={segments}
        activeSegmentIndex={activeSegmentIndex}
        searchQuery={searchQuery}
        totalDuration={transcript.duration_seconds ?? undefined}
        onTimestampClick={handleTimestampClick}
      />
    </div>
  );
}
