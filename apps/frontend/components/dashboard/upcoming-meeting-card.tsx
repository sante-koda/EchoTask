import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Video } from "lucide-react";
import Link from "next/link";

interface UpcomingMeetingCardProps {
  meeting?: {
    title: string;
    scheduled_start: string | null;
    id: string;
  } | null;
}

export function UpcomingMeetingCard({ meeting }: UpcomingMeetingCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold text-text-primary">
          Upcoming Meeting
        </CardTitle>
      </CardHeader>
      <CardContent>
        {meeting ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-radius-md bg-accent-soft">
                <Calendar className="h-5 w-5 text-accent-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-text-primary">
                  {meeting.title}
                </p>
                <p className="mt-0.5 text-sm text-text-secondary">
                  {meeting.scheduled_start && (
                    <>
                      {new Date(
                        meeting.scheduled_start
                      ).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      ·{" "}
                      {new Date(
                        meeting.scheduled_start
                      ).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}
                    </>
                  )}
                </p>
              </div>
            </div>
            <Link href={`/app/meetings/${meeting.id}`}>
              <Button className="w-full bg-gradient-primary text-white hover:brightness-110">
                <Video className="mr-2 h-4 w-4" />
                Join Meeting
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2">
              <Calendar className="h-6 w-6 text-text-muted" />
            </div>
            <p className="mt-3 text-sm font-medium text-text-primary">
              No upcoming meetings
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Schedule a meeting to get started
            </p>
            <Link href="/app/meetings?new=1" className="mt-4">
              <Button variant="secondary" size="sm">
                New Meeting
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
