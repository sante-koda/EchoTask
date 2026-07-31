"use client";

import { Clock, Database, Download, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/layout/PageTransition";
import { PreferenceCard } from "@/components/settings/PreferenceCard";
import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsSection } from "@/components/settings/SettingsSection";

const retentionOptions = [
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "forever", label: "Never delete" },
];

export default function DataPrivacyPage() {
  const [retention, setRetention] = useState("90");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <Link href="/app/settings" className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
          &larr; Back to Settings
        </Link>
        <SettingsHeader icon={Database} title="Data & Privacy" description="Manage your data, export options, and privacy settings." />

        <SettingsSection title="Export Data" description="Download a copy of your EchoTask data.">
          <PreferenceCard>
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-text-secondary"><Download className="h-5 w-5" /></div>
              <div className="flex-1">
                <p className="font-medium text-text-primary">Export My Data</p>
                <p className="text-sm text-text-secondary">Export all your meetings, transcripts, tasks, and insights.</p>
              </div>
              <Button variant="secondary" size="sm" disabled>Export</Button>
            </div>
          </PreferenceCard>
        </SettingsSection>

        <SettingsSection title="Retention Settings" description="Control how long your data is kept." className="mt-8">
          <PreferenceCard>
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-text-secondary"><Clock className="h-5 w-5" /></div>
              <div className="flex-1">
                <p className="font-medium text-text-primary">Data Retention Period</p>
                <p className="mt-1 text-sm text-text-secondary">Choose how long EchoTask retains your meeting recordings, transcripts, and generated insights.</p>
                <div className="mt-3 flex gap-2">
                  {retentionOptions.map((option) => (
                    <button key={option.value} onClick={() => setRetention(option.value)}
                      className={`rounded-lg border-2 px-4 py-2 text-sm transition-all duration-150 ${retention === option.value ? "border-accent-primary bg-accent-soft text-accent-primary font-medium" : "border-border-primary bg-surface-2 text-text-secondary hover:border-border-soft"}`}>
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex justify-end">
                  <Button variant="primary" size="sm" disabled>Save Retention</Button>
                </div>
              </div>
            </div>
          </PreferenceCard>
        </SettingsSection>

        <SettingsSection title="Delete Account" description="Permanently delete your account and all data." className="mt-8">
          <PreferenceCard className="border-error/30 bg-error-soft/30">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-error-soft text-error"><Trash2 className="h-5 w-5" /></div>
              <div className="flex-1">
                <p className="font-medium text-error">Danger Zone</p>
                <p className="mt-1 text-sm text-text-secondary">Once you delete your account, there is no going back. This action permanently removes all your data including meetings, transcripts, tasks, and insights.</p>
                <div className="mt-3">
                  <Button variant="secondary" size="sm" className="border-error text-error hover:bg-error-soft" onClick={() => setShowDeleteConfirm(true)}>Delete Account</Button>
                </div>
              </div>
            </div>
          </PreferenceCard>
        </SettingsSection>

        <ConfirmDialog open={showDeleteConfirm} onCancel={() => setShowDeleteConfirm(false)} title="Delete Account"
          message="Are you sure you want to delete your account? This action is irreversible and will permanently remove all your data including meetings, transcripts, tasks, and insights."
          confirmLabel="Delete Account" variant="danger" onConfirm={() => {
            setShowDeleteConfirm(false);
            toast.info("Account deletion is not available yet. Contact support for help.");
          }} />
      </div>
    </PageTransition>
  );
}
