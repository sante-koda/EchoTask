"use client"

import { ErrorMessage } from "@/components/feedback/ErrorMessage"

export default function InsightsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <ErrorMessage
        title="Failed to load insights"
        message={error.message || "An unexpected error occurred. Please try again."}
        onRetry={reset}
      />
    </div>
  )
}
