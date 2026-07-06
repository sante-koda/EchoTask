"use client";

import { Bell } from "lucide-react";
import { sampleNotifications } from "./sample-data";

export function NotificationMockup() {
  const unreadCount = sampleNotifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-text-primary" />
          <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
        </div>
        {unreadCount > 0 && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-primary text-[9px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </div>
      <div className="space-y-1.5">
        {sampleNotifications.map((n) => (
          <div
            key={n.title}
            className={`rounded-lg p-2.5 transition-colors ${
              n.read ? "bg-bg-secondary" : "bg-accent-soft/50"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] ${n.read ? "text-text-secondary" : "font-medium text-text-primary"}`}>
                  {n.title}
                </p>
                <p className="mt-0.5 text-[9px] text-text-secondary">{n.meeting}</p>
              </div>
              <span className="shrink-0 text-[9px] text-text-secondary">{n.time}</span>
            </div>
            {!n.read && <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent-primary" />}
          </div>
        ))}
      </div>
    </div>
  );
}
