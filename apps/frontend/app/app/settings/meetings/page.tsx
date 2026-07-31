"use client";

import { MessageSquare } from "lucide-react";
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
import { getSettings, updateMeetingPreferences } from "@/services/settings.service";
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

const languages = [
  { value: "en", label: "English" }, { value: "es", label: "Spanish" }, { value: "fr", label: "French" },
  { value: "de", label: "German" }, { value: "ja", label: "Japanese" }, { value: "zh", label: "Chinese" },
];

export default function MeetingPreferencesPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading, isError, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [autoProcess, setAutoProcess] = useState(true);
  const [autoSummary, setAutoSummary] = useState(true);
  const [autoExtract, setAutoExtract] = useState(true);
  const [detectDecisions, setDetectDecisions] = useState(true);
  const [detectRisks, setDetectRisks] = useState(true);
  const [defaultLang, setDefaultLang] = useState("en");
  const [initialized, setInitialized] = useState(false);

  if (settings && !initialized) {
    setAutoProcess(settings.meeting_preferences.auto_process_meetings);
    setAutoSummary(settings.meeting_preferences.auto_generate_summary);
    setAutoExtract(settings.meeting_preferences.auto_extract_tasks);
    setDetectDecisions(settings.meeting_preferences.detect_decisions);
    setDetectRisks(settings.meeting_preferences.detect_risks);
    setDefaultLang(settings.meeting_preferences.default_language);
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: () => updateMeetingPreferences({ auto_process_meetings: autoProcess, auto_generate_summary: autoSummary, auto_extract_tasks: autoExtract, detect_decisions: detectDecisions, detect_risks: detectRisks, default_language: defaultLang }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Meeting preferences saved");
    },
    onError: () => toast.error("Failed to save meeting preferences"),
  });

  if (isLoading) return <FormSkeleton rows={4} />;
  if (isError) return <ErrorMessage message="Failed to load settings." onRetry={refetch} />;
  if (!settings) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <Link href="/app/settings" className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
          &larr; Back to Settings
        </Link>
        <SettingsHeader icon={MessageSquare} title="Meeting Preferences" description="Configure how EchoTask processes your meetings." />

        <SettingsSection title="Processing" description="Control automatic meeting processing behavior.">
          <PreferenceCard>
            <div className="space-y-3">
              <ToggleRow label="Auto process meetings" description="Automatically process meetings after upload" checked={autoProcess} onChange={setAutoProcess} />
              <ToggleRow label="Generate summaries automatically" description="Create AI summaries when processing completes" checked={autoSummary} onChange={setAutoSummary} />
              <ToggleRow label="Extract tasks automatically" description="Auto-detect and create tasks from meeting content" checked={autoExtract} onChange={setAutoExtract} />
              <ToggleRow label="Detect decisions" description="Identify decisions made during meetings" checked={detectDecisions} onChange={setDetectDecisions} />
              <ToggleRow label="Detect risks" description="Identify risks mentioned during meetings" checked={detectRisks} onChange={setDetectRisks} />
            </div>
          </PreferenceCard>
        </SettingsSection>

        <SettingsSection title="Language" description="Set the default language for meeting processing." className="mt-8">
          <PreferenceCard>
            <label htmlFor="default_language" className="mb-1.5 block text-sm font-medium text-text-primary">Default Language</label>
            <select id="default_language" value={defaultLang} onChange={(e) => setDefaultLang(e.target.value)}
              className="w-full rounded-lg border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-primary focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary">
              {languages.map((lang) => <option key={lang.value} value={lang.value}>{lang.label}</option>)}
            </select>
          </PreferenceCard>
          <div className="flex justify-end">
            <SaveButton onClick={() => mutation.mutate()} disabled={mutation.isPending} loading={mutation.isPending} />
          </div>
        </SettingsSection>
      </div>
    </PageTransition>
  );
}
