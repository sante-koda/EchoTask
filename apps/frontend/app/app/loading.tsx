import { LoadingState } from "@/components/feedback/LoadingState"

export default function AppLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LoadingState message="Loading..." size="lg" />
    </div>
  )
}
