"use client";

import { Bell, Database, Eye, Lock, MessageSquare, Puzzle, User } from "lucide-react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorMessage } from "@/components/feedback/ErrorMessage";
import { FormSkeleton } from "@/components/feedback/LoadingState";
import { PageTransition } from "@/components/layout/PageTransition";
import { PreferenceCard } from "@/components/settings/PreferenceCard";
import { SaveButton } from "@/components/settings/SaveButton";
import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { getSettings, updateAppearance, updateProfile } from "@/services/settings.service";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Eye },
] as const;

const categories = [
  { href: "/app/settings/notifications", label: "Notifications", icon: Bell, description: "Email and in-app notification preferences" },
  { href: "/app/settings/meetings", label: "Meetings", icon: MessageSquare, description: "Meeting processing and AI preferences" },
  { href: "/app/settings/integrations", label: "Integrations", icon: Puzzle, description: "Connect external services" },
  { href: "/app/settings/security", label: "Security", icon: Lock, description: "Password, sessions, and 2FA" },
  { href: "/app/settings/data", label: "Data & Privacy", icon: Database, description: "Export, retention, and account deletion" },
];

const themeOptions = [
  { value: "light", label: "Light", description: "Always use light mode" },
  { value: "dark", label: "Dark", description: "Always use dark mode" },
  { value: "system", label: "System", description: "Follow system preference" },
] as const;

const densityOptions = [
  { value: "comfortable", label: "Comfortable", description: "More spacing and padding" },
  { value: "compact", label: "Compact", description: "Tighter spacing for more content" },
] as const;

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading, isError, refetch } = useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
  });
  const { setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<"profile" | "appearance">("profile");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("system");
  const [density, setDensity] = useState("comfortable");
  const [animations, setAnimations] = useState(true);
  const [initialized, setInitialized] = useState(false);

  if (settings && !initialized) {
    setFirstName(settings.profile.first_name);
    setLastName(settings.profile.last_name);
    setSelectedTheme(settings.appearance.theme);
    setDensity(settings.appearance.interface_density);
    setAnimations(settings.appearance.animation_enabled);
    setInitialized(true);
  }

  const profileMutation = useMutation({
    mutationFn: () => updateProfile({ first_name: firstName, last_name: lastName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Profile updated");
    },
    onError: () => toast.error("Failed to update profile"),
  });

  const appearanceMutation = useMutation({
    mutationFn: () =>
      updateAppearance({
        theme: selectedTheme as "light" | "dark" | "system",
        interface_density: density as "comfortable" | "compact",
        animation_enabled: animations,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Appearance updated");
    },
    onError: () => toast.error("Failed to update appearance"),
  });

  if (isLoading) return <FormSkeleton rows={4} />;
  if (isError) return <ErrorMessage message="Failed to load settings." onRetry={refetch} />;
  if (!settings) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <SettingsHeader
          icon={User}
          title="Settings"
          description="Manage your account, appearance, and preferences."
        />

        <div className="mb-8 border-b border-border-primary">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-all duration-150",
                  activeTab === tab.id
                    ? "border-accent-primary text-accent-primary"
                    : "border-transparent text-text-secondary hover:text-text-primary hover:border-border-primary",
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "profile" && (
          <SettingsSection title="Personal Information" description="Update your name and contact details.">
            <PreferenceCard>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent-primary text-xl font-semibold">
                  {settings.profile.first_name?.charAt(0)?.toUpperCase() || "U"}
                  {settings.profile.last_name?.charAt(0)?.toUpperCase() || ""}
                </div>
                <div>
                  <p className="font-medium text-text-primary">
                    {settings.profile.first_name} {settings.profile.last_name}
                  </p>
                  <p className="text-sm text-text-secondary">{settings.profile.email}</p>
                  <span className="inline-block mt-1 rounded-full bg-accent-soft px-3 py-0.5 text-xs font-medium text-accent-primary capitalize">
                    {settings.profile.role}
                  </span>
                </div>
              </div>
            </PreferenceCard>

            <PreferenceCard>
              <div className="space-y-4">
                <div>
                  <label htmlFor="first_name" className="mb-1.5 block text-sm font-medium text-text-primary">First Name</label>
                  <input id="first_name" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-lg border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary" placeholder="Enter first name" />
                </div>
                <div>
                  <label htmlFor="last_name" className="mb-1.5 block text-sm font-medium text-text-primary">Last Name</label>
                  <input id="last_name" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-lg border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary" placeholder="Enter last name" />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-text-primary">Email</label>
                  <input id="email" type="email" value={settings.profile.email} disabled
                    className="w-full rounded-lg border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-secondary opacity-60 cursor-not-allowed" />
                  <p className="mt-1 text-xs text-text-secondary">Email cannot be changed.</p>
                </div>
              </div>
            </PreferenceCard>

            <div className="flex justify-end">
              <SaveButton onClick={() => profileMutation.mutate()} disabled={profileMutation.isPending} loading={profileMutation.isPending} />
            </div>
          </SettingsSection>
        )}

        {activeTab === "appearance" && (
          <>
            <SettingsSection title="Theme" description="Choose your preferred color scheme.">
              <PreferenceCard>
                <div className="grid gap-3 sm:grid-cols-3">
                  {themeOptions.map((option) => (
                    <button key={option.value} onClick={() => { setSelectedTheme(option.value); setTheme(option.value); }}
                      className={cn("rounded-lg border-2 p-4 text-left transition-all duration-150",
                        selectedTheme === option.value ? "border-accent-primary bg-accent-soft" : "border-border-primary bg-surface-2 hover:border-border-soft")}>
                      <p className="text-sm font-medium text-text-primary">{option.label}</p>
                      <p className="mt-1 text-xs text-text-secondary">{option.description}</p>
                    </button>
                  ))}
                </div>
              </PreferenceCard>
            </SettingsSection>

            <SettingsSection title="Layout" description="Control spacing and visual effects." className="mt-8">
              <PreferenceCard>
                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-text-primary">Interface Density</label>
                    <div className="flex gap-3">
                      {densityOptions.map((option) => (
                        <button key={option.value} onClick={() => setDensity(option.value)}
                          className={cn("flex-1 rounded-lg border-2 p-3 text-left transition-all duration-150",
                            density === option.value ? "border-accent-primary bg-accent-soft" : "border-border-primary bg-surface-2 hover:border-border-soft")}>
                          <p className="text-sm font-medium text-text-primary">{option.label}</p>
                          <p className="mt-0.5 text-xs text-text-secondary">{option.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border-primary bg-surface-2 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-text-primary">Animations</p>
                      <p className="text-xs text-text-secondary">Enable page transitions and micro-interactions</p>
                    </div>
                    <button role="switch" aria-checked={animations} aria-label="Animations" onClick={() => setAnimations(!animations)}
                      className={cn("relative h-6 w-11 rounded-full transition-colors duration-200 flex-shrink-0",
                        animations ? "bg-accent-primary" : "bg-surface-2 border border-border-primary")}>
                      <span className={cn("block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200",
                        animations ? "translate-x-[22px]" : "translate-x-[3px]")} />
                    </button>
                  </div>
                </div>
              </PreferenceCard>
              <div className="flex justify-end">
                <SaveButton onClick={() => appearanceMutation.mutate()} disabled={appearanceMutation.isPending} loading={appearanceMutation.isPending} />
              </div>
            </SettingsSection>
          </>
        )}

        <div className="mt-12 border-t border-border-primary pt-8">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-secondary">More Settings</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {categories.map((cat) => (
              <Link key={cat.href} href={cat.href}
                className="flex items-center gap-4 rounded-xl border border-border-primary bg-surface-1 p-4 shadow-sm transition-all duration-150 hover:border-border-soft hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent-primary">
                  <cat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">{cat.label}</p>
                  <p className="text-sm text-text-secondary">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
