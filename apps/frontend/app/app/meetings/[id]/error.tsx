"use client"

import { ErrorMessage } from "@/components/feedback/ErrorMessage"
import Link from "next/link"

export default function MeetingError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <ErrorMessage
        title="Failed to load meeting"
        message={error.message || "An unexpected error occurred. Please try again."}
        onRetry={reset}
      />
      <div className="mt-4">
        <Link
          href="/app/meetings"
          className="text-sm text-accent-primary hover:underline"
        >
          Back to meetings
        </Link>
      </div>
    </div>
  )
}
