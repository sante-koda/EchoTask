export function formatTimestamp(seconds: number | null | undefined, totalDuration?: number): string | null {
  if (seconds === null || seconds === undefined) return null;
  const total = totalDuration ?? seconds;
  const useHours = total >= 3600;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (useHours) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function confidencePercentage(score: number): number {
  return Math.round(score * 100);
}

export function confidenceLabel(percentage: number): string {
  if (percentage >= 80) return "High Confidence";
  if (percentage >= 50) return "Medium Confidence";
  return "Low Confidence";
}

export function confidenceColor(percentage: number): string {
  if (percentage >= 80) return "bg-success";
  if (percentage >= 50) return "bg-warning";
  return "bg-error";
}
