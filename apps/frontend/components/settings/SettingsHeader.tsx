import type { LucideIcon } from "lucide-react";

interface SettingsHeaderProps {
  icon: LucideIcon;
  title: string;
  description?: string;
}

export function SettingsHeader({ icon: Icon, title, description }: SettingsHeaderProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">{title}</h1>
          {description && (
            <p className="mt-0.5 text-sm text-text-secondary">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
