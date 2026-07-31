"use client";

import { Brain } from "lucide-react";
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
import { getSettings, updateAIPreferences } from "@/services/settings.service";
import { cn } from "@/lib/utils";

const summaryStyles = [
  { value: "professional", label: "Professional", description: "Concise, business-appropriate summaries" },
  { value: "detailed", label: "Detailed", description: "Comprehensive, thorough summaries" },
  { value: "executive", label: "Executive", description: "High-level executive briefings" },
  { value: "bullet_points", label: "Bullet Points", description: "Quick scannable bullet-point summaries" },
] as const;

const processingModes = [
  { value: "fast", label: "Fast", description: "Prioritize speed over depth" },
  { value: "balanced", label: "Balanced", description: "Balance between speed and quality" },
  { value: "detailed", label: "Detailed", description: "Maximum analysis depth" },
] as const;

export default function AIPreferencesPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading, isError, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [summaryStyle, setSummaryStyle] = useState("professional");
  const [processingMode, setProcessingMode] = useState("balanced");
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7);
  const [requireConfirmation, setRequireConfirmation] = useState(false);
  const [initialized, setInitialized] = useState(false);

  if (settings && !initialized) {
    setSummaryStyle(settings.ai_preferences.summary_style);
    setProcessingMode(settings.ai_preferences.processing_mode);
    setConfidenceThreshold(settings.ai_preferences.task_confidence_threshold);
    setRequireConfirmation(settings.ai_preferences.require_task_confirmation);
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: () => updateAIPreferences({ summary_style: summaryStyle as any, processing_mode: processingMode as any, task_confidence_threshold: confidenceThreshold, require_task_confirmation: requireConfirmation }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("AI preferences saved");
    },
    onError: () => toast.error("Failed to save AI preferences"),
  });

  if (isLoading) return <FormSkeleton rows={3} />;
  if (isError) return <ErrorMessage message="Failed to load settings." onRetry={refetch} />;
  if (!settings) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <Link href="/app/settings" className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
          &larr; Back to Settings
        </Link>
        <SettingsHeader icon={Brain} title="AI Preferences" description="Configure how EchoTask's AI processes your content." />

        <SettingsSection title="Summary Style" description="Choose how AI summaries are generated.">
          <PreferenceCard>
            <div className="grid gap-3 sm:grid-cols-2">
              {summaryStyles.map((style) => (
                <button key={style.value} onClick={() => setSummaryStyle(style.value)}
                  className={cn("rounded-lg border-2 p-3 text-left transition-all duration-150", summaryStyle === style.value ? "border-accent-primary bg-accent-soft" : "border-border-primary bg-surface-2 hover:border-border-soft")}>
                  <p className="text-sm font-medium text-text-primary">{style.label}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">{style.description}</p>
                </button>
              ))}
            </div>
          </PreferenceCard>
        </SettingsSection>

        <SettingsSection title="Processing" description="Configure AI processing behavior." className="mt-8">
          <PreferenceCard>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-text-primary">Processing Mode</label>
                <div className="flex gap-3">
                  {processingModes.map((mode) => (
                    <button key={mode.value} onClick={() => setProcessingMode(mode.value)}
                      className={cn("flex-1 rounded-lg border-2 p-3 text-left transition-all duration-150", processingMode === mode.value ? "border-accent-primary bg-accent-soft" : "border-border-primary bg-surface-2 hover:border-border-soft")}>
                      <p className="text-sm font-medium text-text-primary">{mode.label}</p>
                      <p className="mt-0.5 text-xs text-text-secondary">{mode.description}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="confidence" className="mb-1.5 block text-sm font-medium text-text-primary">Task Confidence Threshold: {Math.round(confidenceThreshold * 100)}%</label>
                <input id="confidence" type="range" min="0" max="100" value={Math.round(confidenceThreshold * 100)} onChange={(e) => setConfidenceThreshold(Number(e.target.value) / 100)} className="w-full accent-accent-primary" />
                <div className="mt-1 flex justify-between text-xs text-text-secondary"><span>0%</span><span>50%</span><span>100%</span></div>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border-primary bg-surface-2 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-text-primary">Require task confirmation</p>
                  <p className="text-xs text-text-secondary">Review and confirm before tasks are created</p>
                </div>
                <button role="switch" aria-checked={requireConfirmation} aria-label="Require task confirmation" onClick={() => setRequireConfirmation(!requireConfirmation)}
                  className={cn("relative h-6 w-11 rounded-full transition-colors duration-200 flex-shrink-0", requireConfirmation ? "bg-accent-primary" : "bg-surface-2 border border-border-primary")}>
                  <span className={cn("block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200", requireConfirmation ? "translate-x-[22px]" : "translate-x-[3px]")} />
                </button>
              </div>
            </div>
          </PreferenceCard>
          <div className="flex justify-end">
            <SaveButton onClick={() => mutation.mutate()} disabled={mutation.isPending} loading={mutation.isPending} />
          </div>
        </SettingsSection>
      </div>
    </PageTransition>
  );
}
