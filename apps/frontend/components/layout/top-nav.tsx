"use client";

import { Bell, LogOut, Search, Settings, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useAuthStore } from "@/store/auth";

export function TopNav() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    router.push("/login");
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-border-primary bg-bg-secondary px-6">
      <div className="flex items-center gap-3">
        <div className="relative hidden md:flex">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            placeholder="Search meetings, tasks..."
            className="w-72 rounded-md border border-border-primary bg-surface-1 py-2 pl-9 pr-4 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />

        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-accent-soft/50 transition-all duration-150"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-error" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-text-secondary hover:text-text-primary hover:bg-accent-soft/50 transition-all duration-150"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#2F6BFF] to-[#4C8DFF] text-xs font-bold text-white">
              {user ? `${user.first_name[0]}${user.last_name[0]}` : "??"}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-sm font-medium text-text-primary">
                {user ? `${user.first_name} ${user.last_name}` : "User"}
              </p>
              <p className="text-xs text-text-secondary capitalize">{user?.role || "guest"}</p>
            </div>
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-border-primary bg-surface-1 py-2 shadow-lg">
                <div className="border-b border-border-primary px-4 pb-2 mb-1">
                  <p className="text-sm font-medium text-text-primary">{user?.email}</p>
                </div>
                <Link
                  href="/app/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-accent-soft/50"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-accent-soft/50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
