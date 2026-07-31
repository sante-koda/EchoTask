"use client";

import { formatDistanceToNow } from "date-fns";
import { CheckCheck, Clock, FileText, AlertTriangle, Bell } from "lucide-react";
import type { Notification } from "@/types/notification";
import { cn } from "@/lib/utils";

const typeIcons: Record<string, React.ElementType> = {
  task_assigned: FileText,
  deadline_reminder: Clock,
  overdue: AlertTriangle,
  meeting_processed: Bell,
};

interface NotificationItemProps {
  notification: Notification;
  onMarkRead?: (id: string) => void;
}

export function NotificationItem({
  notification,
  onMarkRead,
}: NotificationItemProps) {
  const Icon = typeIcons[notification.notification_type] || Bell;

  return (
    <div
      className={cn(
        "flex gap-3 px-4 py-3 transition-colors",
        !notification.is_read && "bg-accent-soft/30",
        "hover:bg-accent-soft/50",
      )}
    >
      <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft/50">
        <Icon className="h-4 w-4 text-accent-primary" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "text-sm",
              notification.is_read
                ? "text-text-secondary"
                : "font-medium text-text-primary",
            )}
          >
            {notification.title}
          </p>
          {!notification.is_read && (
            <button
              onClick={() => onMarkRead?.(notification.id)}
              className="flex-shrink-0 rounded p-2 -m-1 text-text-secondary hover:text-accent-primary transition-colors"
              aria-label="Mark as read"
            >
              <CheckCheck className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="mt-0.5 text-sm text-text-secondary line-clamp-2">
          {notification.message}
        </p>
        <p className="mt-1 text-xs text-text-secondary">
          {formatDistanceToNow(new Date(notification.created_at), {
            addSuffix: true,
          })}
        </p>
      </div>
    </div>
  );
}
