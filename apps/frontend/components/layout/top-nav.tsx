"use client";

import { Bell, ChevronDown, CircleHelp, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";

const navItems = [
  { href: "/app/dashboard", label: "Overview" },
  { href: "/app/meetings", label: "Meetings" },
  { href: "/app/tasks", label: "Tasks" },
  { href: "/app/insights", label: "Insights" },
  { href: "/app/notifications", label: "Notifications" },
  { href: "/app/settings", label: "Settings" },
];

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthStore();

  const isActive = (href: string) => {
    if (href === "/app/dashboard") return pathname === "/app/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-border-light bg-surface-1 pl-6 pr-4">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-primary">
            <img src="/echo-logo2.png" alt="EchoTask" className="h-5 w-5" />
          </div>
          <span className="text-base font-bold text-text-heading">EchoTask</span>
        </div>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-dark-pill text-white"
                    : "text-text-muted hover:text-text-heading"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => router.push("/app/search")}
          aria-label="Search"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border-light bg-surface-1 text-text-secondary hover:text-text-primary"
        >
          <Search className="h-4 w-4" />
        </button>

        <button
          onClick={() => router.push("/app/notifications")}
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border-light bg-surface-1 text-text-secondary hover:text-text-primary"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-error" />
        </button>

        <button
          aria-label="Help"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border-light bg-surface-1 text-text-secondary hover:text-text-primary"
        >
          <CircleHelp className="h-4 w-4" />
        </button>

        <button
          onClick={() => router.push("/app/settings")}
          className="ml-1 flex items-center gap-2 rounded-full border border-border-light bg-surface-1 px-2 py-1 pr-3 hover:bg-surface-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-primary">
            {user ? `${(user.first_name?.[0] || "U")}${user.last_name?.[0] || ""}` : "?"}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-semibold text-text-heading leading-tight">
              {user ? `${user.first_name} ${user.last_name}` : "User"}
            </p>
            <p className="text-xs text-text-muted leading-tight">{user?.email || ""}</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-text-secondary" />
        </button>
      </div>
    </header>
  );
}
