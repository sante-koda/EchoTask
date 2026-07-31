import { LoadingState } from "@/components/feedback/LoadingState"

export default function InsightsLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LoadingState message="Loading insights..." size="lg" />
    </div>
  )
}
