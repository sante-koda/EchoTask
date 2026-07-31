"use client";

import { useQuery } from "@tanstack/react-query";
import { Calendar, Puzzle, Video } from "lucide-react";
import Link from "next/link";

import { CalendarSyncButton } from "@/components/integrations/CalendarSyncButton";
import { ExternalMeetingCard } from "@/components/integrations/ExternalMeetingCard";
import { GoogleIntegrationCard } from "@/components/integrations/GoogleIntegrationCard";
import { GoogleMeetMeetingCard } from "@/components/integrations/GoogleMeetMeetingCard";
import { ErrorMessage } from "@/components/feedback/ErrorMessage";
import { PageTransition } from "@/components/layout/PageTransition";
import { PreferenceCard } from "@/components/settings/PreferenceCard";
import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { getCalendarEvents, getGoogleMeetings, getIntegrations } from "@/services/integration.service";

function SkeletonCard() {
  return <div className="h-20 animate-pulse rounded-lg border border-border-primary bg-surface-1" />;
}

export default function IntegrationsPage() {
  const {
    data: integrations,
    isLoading: integrationsLoading,
    isError: integrationsError,
    refetch: refetchIntegrations,
  } = useQuery({
    queryKey: ["integrations"],
    queryFn: getIntegrations,
  });

  const {
    data: events,
    isLoading: eventsLoading,
    isError: eventsError,
    refetch: refetchEvents,
  } = useQuery({
    queryKey: ["calendar-events"],
    queryFn: getCalendarEvents,
  });

  const {
    data: meetings,
    isLoading: meetingsLoading,
    isError: meetingsError,
    refetch: refetchMeetings,
  } = useQuery({
    queryKey: ["google-meetings"],
    queryFn: getGoogleMeetings,
  });

  const googleConnected = integrations?.find((i) => i.provider === "google")?.connected ?? false;
  const lastSynced = events && events.length > 0
    ? new Date(events[0].created_at).toLocaleString()
    : null;

  const handleStatusChange = () => {
    refetchIntegrations();
  };

  const handleSyncStart = () => {
    setTimeout(() => {
      refetchEvents();
      refetchMeetings();
    }, 2000);
  };

  const handleImportComplete = () => {
    refetchMeetings();
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <Link href="/app/settings" className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
          &larr; Back to Settings
        </Link>
        <SettingsHeader icon={Puzzle} title="Integrations" description="Connect your favorite tools and services." />
        <SettingsSection title="Connected Services" description="Link your accounts to extend EchoTask's capabilities.">
          {integrationsError ? (
            <ErrorMessage
              title="Failed to load integrations"
              message="Could not load your connected services. Please try again."
              onRetry={() => refetchIntegrations()}
            />
          ) : integrationsLoading ? (
            <SkeletonCard />
          ) : (
            <div className="space-y-4">
              <GoogleIntegrationCard connected={googleConnected} onStatusChange={handleStatusChange} />
            </div>
          )}
        </SettingsSection>

        {googleConnected && (
          <>
            <div className="mt-8" />
            <SettingsSection title="Google Calendar" description="Sync your Google Calendar events to see upcoming meetings on your dashboard.">
              <PreferenceCard>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-text-primary">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">Google Calendar</p>
                      <p className="text-sm text-text-secondary">
                        {lastSynced ? `Last synced: ${lastSynced}` : "Not synced yet"}
                      </p>
                    </div>
                  </div>
                  <CalendarSyncButton onSyncStart={handleSyncStart} />
                </div>
              </PreferenceCard>

              {eventsError ? (
                <div className="mt-4">
                  <ErrorMessage
                    title="Failed to load calendar events"
                    message="Could not load your synced events. Please try again."
                    onRetry={() => refetchEvents()}
                  />
                </div>
              ) : eventsLoading ? (
                <div className="mt-4 space-y-3">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : events && events.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {events.slice(0, 5).map((event) => (
                    <ExternalMeetingCard key={event.id} meeting={event} />
                  ))}
                </div>
              ) : null}
            </SettingsSection>

            <div className="mt-8" />
            <SettingsSection title="Google Meet Meetings" description="Import your Google Meet meetings into EchoTask for transcription and AI insights.">
              {meetingsError ? (
                <ErrorMessage
                  title="Failed to load Google Meet meetings"
                  message="Could not load importable meetings. Please try again."
                  onRetry={() => refetchMeetings()}
                />
              ) : meetingsLoading ? (
                <div className="space-y-3">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : meetings && meetings.length > 0 ? (
                <div className="space-y-3">
                  {meetings.map((meeting) => (
                    <GoogleMeetMeetingCard
                      key={meeting.id}
                      meeting={meeting}
                      onImportComplete={handleImportComplete}
                    />
                  ))}
                </div>
              ) : (
                <PreferenceCard>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-text-primary">
                      <Video className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">No meetings available</p>
                      <p className="text-sm text-text-secondary">Sync your calendar to find Google Meet meetings ready for import.</p>
                    </div>
                  </div>
                </PreferenceCard>
              )}
            </SettingsSection>
          </>
        )}
      </div>
    </PageTransition>
  );
}
