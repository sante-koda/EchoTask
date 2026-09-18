"use client";

import { useState, useRef, useCallback, useEffect } from "react";

export type RecordingState =
  | "idle"
  | "requesting_permission"
  | "recording"
  | "paused"
  | "stopping"
  | "completed"
  | "error";

export interface UseAudioRecordingReturn {
  state: RecordingState;
  elapsedSeconds: number;
  formattedTime: string;
  audioBlob: Blob | null;
  audioFile: File | null;
  error: string | null;
  mimeType: string | null;
  start: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
}

const PREFERRED_MIME = "audio/webm;codecs=opus";
const FALLBACK_MIMES = ["audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];

function getSupportedMimeType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  if (MediaRecorder.isTypeSupported(PREFERRED_MIME)) return PREFERRED_MIME;
  for (const mime of FALLBACK_MIMES) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return null;
}

function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function generateFilename(mimeType: string): string {
  const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const ext = mimeType.includes("webm")
    ? "webm"
    : mimeType.includes("ogg")
      ? "ogg"
      : mimeType.includes("mp4")
        ? "m4a"
        : "webm";
  return `recording-${ts}.${ext}`;
}

export function useAudioRecording(): UseAudioRecordingReturn {
  const [state, setState] = useState<RecordingState>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedElapsedRef = useRef<number>(0);
  const mountedRef = useRef(true);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    clearTimer();
    timerRef.current = setInterval(() => {
      if (!mountedRef.current) return;
      const now = Date.now();
      const delta = Math.floor((now - startTimeRef.current) / 1000);
      setElapsedSeconds(pausedElapsedRef.current + delta);
    }, 250);
  }, [clearTimer]);

  const pauseTimer = useCallback(() => {
    const delta = Math.floor((Date.now() - startTimeRef.current) / 1000);
    pausedElapsedRef.current += delta;
    clearTimer();
  }, [clearTimer]);

  const resetTimer = useCallback(() => {
    clearTimer();
    setElapsedSeconds(0);
    pausedElapsedRef.current = 0;
    startTimeRef.current = 0;
  }, [clearTimer]);

  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // already stopped
      }
    }
    recorderRef.current = null;
    chunksRef.current = [];
    clearTimer();
  }, [clearTimer]);

  const start = useCallback(async () => {
    setError(null);
    setAudioBlob(null);
    setAudioFile(null);
    chunksRef.current = [];
    pausedElapsedRef.current = 0;

    const supported = getSupportedMimeType();
    if (!supported) {
      setError("Your browser does not support audio recording.");
      setState("error");
      return;
    }
    setMimeType(supported);

    setState("requesting_permission");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Microphone permission denied. Please allow microphone access and try again."
          : err instanceof DOMException && err.name === "NotFoundError"
            ? "No microphone found. Please connect a microphone and try again."
            : "Could not access microphone. Please check your settings.";
      setError(msg);
      setState("error");
      return;
    }

    if (!mountedRef.current) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    streamRef.current = stream;

    const recorder = new MediaRecorder(stream, { mimeType: supported });
    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      if (!mountedRef.current) return;
      const blob = new Blob(chunksRef.current, { type: supported });
      const file = new File([blob], generateFilename(supported), {
        type: supported,
        lastModified: Date.now(),
      });
      setAudioBlob(blob);
      setAudioFile(file);
      setState("completed");

      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      recorderRef.current = null;
      chunksRef.current = [];
    };

    recorder.onerror = () => {
      if (!mountedRef.current) return;
      setError("Recording failed unexpectedly.");
      setState("error");
      cleanupStream();
    };

    recorder.start(1000);
    setState("recording");
    startTimer();
  }, [cleanupStream, startTimer]);

  const pause = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.pause();
      pauseTimer();
      setState("paused");
    }
  }, [pauseTimer]);

  const resume = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === "paused") {
      recorderRef.current.resume();
      startTimer();
      setState("recording");
    }
  }, [startTimer]);

  const stop = useCallback(() => {
    if (
      recorderRef.current &&
      (recorderRef.current.state === "recording" || recorderRef.current.state === "paused")
    ) {
      setState("stopping");
      clearTimer();
      const delta = Math.floor((Date.now() - startTimeRef.current) / 1000);
      pausedElapsedRef.current += delta;
      setElapsedSeconds(pausedElapsedRef.current);
      recorderRef.current.stop();
    }
  }, [clearTimer]);

  const reset = useCallback(() => {
    cleanupStream();
    setState("idle");
    setAudioBlob(null);
    setAudioFile(null);
    setError(null);
    setMimeType(null);
    resetTimer();
  }, [cleanupStream, resetTimer]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanupStream();
    };
  }, [cleanupStream]);

  return {
    state,
    elapsedSeconds,
    formattedTime: formatElapsed(elapsedSeconds),
    audioBlob,
    audioFile,
    error,
    mimeType,
    start,
    pause,
    resume,
    stop,
    reset,
  };
}
