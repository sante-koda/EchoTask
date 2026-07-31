"use client";

import { useEffect, useRef } from "react";
import { Bell } from "lucide-react";
import Link from "next/link";
import type { Notification } from "@/types/notification";
import { NotificationItem } from "./NotificationItem";

interface NotificationDropdownProps {
  notifications: Notification[];
  unreadCount: number;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClose: () => void;
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  onClose,
}: NotificationDropdownProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw-2rem)] max-w-sm rounded-lg border border-border-primary bg-surface-1 shadow-lg"
    >
      <div className="flex items-center justify-between border-b border-border-primary px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-accent-primary" />
          <span className="text-sm font-medium text-text-primary">
            Notifications
          </span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-accent-primary px-1.5 py-0.5 text-xs font-medium text-white">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs font-medium text-accent-primary hover:text-accent-primary/80 transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-text-secondary">
            <Bell className="h-8 w-8" />
            <p className="text-sm">No notifications yet</p>
          </div>
        ) : (
          notifications.slice(0, 10).map((n) => (
            <NotificationItem
              key={n.id}
              notification={n}
              onMarkRead={onMarkRead}
            />
          ))
        )}
      </div>

      <div className="border-t border-border-primary">
        <Link
          href="/app/notifications"
          onClick={onClose}
          className="flex items-center justify-center px-4 py-2.5 text-sm font-medium text-accent-primary hover:text-accent-primary/80 hover:bg-accent-soft/30 transition-colors"
        >
          View all notifications
        </Link>
      </div>
    </div>
  );
}
