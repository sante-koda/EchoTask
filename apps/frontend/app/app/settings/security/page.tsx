"use client";

import { Lock, Smartphone, ShieldAlert, Clock } from "lucide-react";
import Link from "next/link";
import { PageTransition } from "@/components/layout/PageTransition";
import { PreferenceCard } from "@/components/settings/PreferenceCard";
import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const sessions = [
  { browser: "Chrome 125", device: "macOS 14.5", ip: "192.168.1.42", lastActive: "Active now", current: true },
  { browser: "Safari 18", device: "iOS 18.0", ip: "192.168.1.42", lastActive: "2 hours ago", current: false },
];

export default function SecurityPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <Link href="/app/settings" className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
          &larr; Back to Settings
        </Link>
        <SettingsHeader icon={Lock} title="Security" description="Manage your account security settings." />

        <SettingsSection title="Password" description="Update your account password.">
          <PreferenceCard>
            <div className="space-y-4">
              <div>
                <label htmlFor="current_password" className="mb-1.5 block text-sm font-medium text-text-primary">Current Password</label>
                <input id="current_password" type="password" autoComplete="current-password" disabled className="w-full rounded-lg border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary opacity-60 focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary" placeholder="Enter current password" />
              </div>
              <div>
                <label htmlFor="new_password" className="mb-1.5 block text-sm font-medium text-text-primary">New Password</label>
                <input id="new_password" type="password" autoComplete="new-password" disabled className="w-full rounded-lg border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary opacity-60 focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary" placeholder="Enter new password" />
              </div>
              <div>
                <label htmlFor="confirm_password" className="mb-1.5 block text-sm font-medium text-text-primary">Confirm New Password</label>
                <input id="confirm_password" type="password" autoComplete="new-password" disabled className="w-full rounded-lg border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary opacity-60 focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary" placeholder="Confirm new password" />
              </div>
              <div className="flex items-center justify-end gap-3">
                <span className="flex items-center gap-1.5 text-xs text-text-secondary"><Clock className="h-3 w-3" />Coming soon</span>
                <Button variant="primary" size="sm" disabled>Change Password</Button>
              </div>
            </div>
          </PreferenceCard>
        </SettingsSection>

        <SettingsSection title="Active Sessions" description="View and manage your active sessions." className="mt-8">
          <PreferenceCard>
            <div className="space-y-3">
              {sessions.map((session, i) => (
                <div key={i} className={cn("flex items-center justify-between rounded-lg border px-4 py-3", session.current ? "border-accent-primary bg-accent-soft/50" : "border-border-primary bg-surface-2")}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-1 text-text-secondary"><Smartphone className="h-4 w-4" /></div>
                    <div>
                      <p className="text-sm font-medium text-text-primary">{session.browser} &mdash; {session.device}</p>
                      <p className="text-xs text-text-secondary">IP: {session.ip} &middot; {session.lastActive}</p>
                    </div>
                  </div>
                  {session.current ? (
                    <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">Current</span>
                  ) : (
                    <Button variant="ghost" size="sm" disabled>Revoke</Button>
                  )}
                </div>
              ))}
            </div>
          </PreferenceCard>
        </SettingsSection>

        <SettingsSection title="Two-Factor Authentication" description="Add an extra layer of security to your account." className="mt-8">
          <PreferenceCard>
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-text-secondary"><ShieldAlert className="h-5 w-5" /></div>
              <div className="flex-1">
                <p className="font-medium text-text-primary">Two-Factor Authentication</p>
                <p className="mt-1 text-sm text-text-secondary">Add an extra layer of security to your account by requiring a verification code in addition to your password.</p>
                <div className="mt-3 flex items-center gap-3">
                  <Button variant="secondary" size="sm" disabled>Enable 2FA</Button>
                  <span className="flex items-center gap-1.5 text-xs text-text-secondary"><Clock className="h-3 w-3" />Coming soon</span>
                </div>
              </div>
            </div>
          </PreferenceCard>
        </SettingsSection>
      </div>
    </PageTransition>
  );
}
