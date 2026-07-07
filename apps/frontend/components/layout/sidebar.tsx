"use client";

import {
  BarChart3,
  Bell,
  ChevronLeft,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/meetings", label: "Meetings", icon: MessageSquare },
  { href: "/app/tasks", label: "Tasks", icon: BarChart3 },
  { href: "/app/insights", label: "Insights", icon: Sparkles },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-border-primary bg-bg-secondary transition-all duration-200",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-border-primary px-4">
        {!collapsed && (
          <Link href="/app/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2F6BFF] to-[#4C8DFF] text-xs font-bold text-white">
              ET
            </div>
            <span className="font-display text-base font-bold text-text-primary">
              EchoTask
            </span>
          </Link>
        )}
        {collapsed && (
          <Link href="/app/dashboard" className="mx-auto">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2F6BFF] to-[#4C8DFF] text-xs font-bold text-white">
              ET
            </div>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-accent-soft/50 transition-all duration-150",
            collapsed && "mx-auto mt-2",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="border-b border-border-primary px-4 py-3">
          <div className="flex items-center gap-2 rounded-md border border-border-primary bg-surface-1 px-3 py-2 text-sm text-text-secondary">
            <Search className="h-4 w-4" />
            <span>Search...</span>
          </div>
        </div>
      )}

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-accent-soft text-accent-primary"
                  : "text-text-secondary hover:text-text-primary hover:bg-accent-soft/50",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
