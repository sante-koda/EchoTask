import { LoadingState } from "@/components/feedback/LoadingState"

export default function MeetingLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LoadingState message="Loading meeting..." size="lg" />
    </div>
  )
}
