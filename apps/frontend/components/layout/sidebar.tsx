"use client";

import {
  Bell,
  Calendar,
  CircleHelp,
  FileText,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuthStore } from "@/store/auth";

const navLinks = [
  { href: "/app/meetings", label: "Meetings", icon: Calendar },
  { href: "/app/tasks", label: "Tasks", icon: FileText },
  { href: "/app/settings", label: "Settings", icon: Users },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-full w-[72px] flex-col items-center border-r border-white/10 bg-gradient-to-b from-dark-green-start to-dark-green-end md:flex">
      <div className="flex flex-col items-center pt-4 pb-3">
        <button
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="flex flex-col items-center gap-0.5 rounded-full bg-white/10 p-2.5"
          aria-label="Toggle theme"
        >
          <Sun className="h-3.5 w-3.5 text-white/60" />
          <Moon className="h-3.5 w-3.5 text-white/60" />
        </button>
      </div>

      <div className="mt-2" />

      <Link
        href="/app/dashboard"
        aria-label="Dashboard"
        aria-current={pathname === "/app/dashboard" ? "page" : undefined}
        className="flex items-center justify-center rounded-xl bg-[#141414] p-3"
      >
        <LayoutDashboard className="h-5 w-5 text-white" />
      </Link>

      <nav className="mt-6 flex flex-col items-center gap-3">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className="rounded-full p-2.5"
            >
              <Icon
                className={`h-5 w-5 ${
                  active ? "text-white" : "text-white/60"
                }`}
              />
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto" />

      <div className="mb-4 flex flex-col items-center gap-3">
        <button
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/60 hover:text-white"
          aria-label="Help"
        >
          <CircleHelp className="h-4 w-4" />
        </button>
        <button
          onClick={handleLogout}
          aria-label="Log out"
          className="rounded-full p-2.5 text-white/60 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </aside>
  );
}
