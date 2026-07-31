"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { ErrorMessage } from "@/components/feedback/ErrorMessage";
import { FormSkeleton } from "@/components/feedback/LoadingState";
import { PageTransition } from "@/components/layout/PageTransition";
import { PreferenceCard } from "@/components/settings/PreferenceCard";
import { SaveButton } from "@/components/settings/SaveButton";
import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { getSettings, updateNotifications } from "@/services/settings.service";
import { cn } from "@/lib/utils";

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border-primary bg-surface-2 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-text-primary">{label}</p>
        <p className="text-xs text-text-secondary">{description}</p>
      </div>
      <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 rounded-full transition-colors duration-200 flex-shrink-0", checked ? "bg-accent-primary" : "bg-surface-2 border border-border-primary")}>
        <span className={cn("block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200", checked ? "translate-x-[22px]" : "translate-x-[3px]")} />
      </button>
    </div>
  );
}

export default function NotificationSettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading, isError, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [emailPrefs, setEmailPrefs] = useState({ email_meeting_completed: true, email_task_assigned: true, email_deadline_reminder: true, email_ai_failure: true, email_weekly_summary: false });
  const [inApp, setInApp] = useState(true);
  const [initialized, setInitialized] = useState(false);

  if (settings && !initialized) {
    setEmailPrefs({ email_meeting_completed: settings.notifications.email_meeting_completed, email_task_assigned: settings.notifications.email_task_assigned, email_deadline_reminder: settings.notifications.email_deadline_reminder, email_ai_failure: settings.notifications.email_ai_failure, email_weekly_summary: settings.notifications.email_weekly_summary });
    setInApp(settings.notifications.in_app_updates);
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: () => updateNotifications({ ...emailPrefs, in_app_updates: inApp }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Notification preferences saved");
    },
    onError: () => toast.error("Failed to save notification preferences"),
  });

  if (isLoading) return <FormSkeleton rows={2} />;
  if (isError) return <ErrorMessage message="Failed to load settings." onRetry={refetch} />;
  if (!settings) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <Link href="/app/settings" className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
          &larr; Back to Settings
        </Link>
        <SettingsHeader icon={Bell} title="Notifications" description="Control how and when you receive notifications." />

        <SettingsSection title="Email Notifications" description="Choose which notifications to receive via email.">
          <PreferenceCard>
            <div className="space-y-3">
              <ToggleRow label="Meeting completed" description="Get notified when a meeting transcription finishes" checked={emailPrefs.email_meeting_completed} onChange={(v) => setEmailPrefs((p) => ({ ...p, email_meeting_completed: v }))} />
              <ToggleRow label="Task assigned" description="Get notified when a task is assigned to you" checked={emailPrefs.email_task_assigned} onChange={(v) => setEmailPrefs((p) => ({ ...p, email_task_assigned: v }))} />
              <ToggleRow label="Deadline reminder" description="Get notified before task deadlines" checked={emailPrefs.email_deadline_reminder} onChange={(v) => setEmailPrefs((p) => ({ ...p, email_deadline_reminder: v }))} />
              <ToggleRow label="AI processing failure" description="Get notified when AI processing fails" checked={emailPrefs.email_ai_failure} onChange={(v) => setEmailPrefs((p) => ({ ...p, email_ai_failure: v }))} />
              <ToggleRow label="Weekly summary" description="Receive a weekly summary of your activity" checked={emailPrefs.email_weekly_summary} onChange={(v) => setEmailPrefs((p) => ({ ...p, email_weekly_summary: v }))} />
            </div>
          </PreferenceCard>
        </SettingsSection>

        <SettingsSection title="In-App Notifications" description="Manage notifications within EchoTask." className="mt-8">
          <PreferenceCard>
            <ToggleRow label="Task updates" description="Show notifications for task assignments and status changes" checked={inApp} onChange={setInApp} />
          </PreferenceCard>
          <div className="flex justify-end">
            <SaveButton onClick={() => mutation.mutate()} disabled={mutation.isPending} loading={mutation.isPending} />
          </div>
        </SettingsSection>
      </div>
    </PageTransition>
  );
}
