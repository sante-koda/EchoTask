"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { triggerCalendarSync } from "@/services/integration.service";

interface CalendarSyncButtonProps {
  onSyncStart?: () => void;
}

export function CalendarSyncButton({ onSyncStart }: CalendarSyncButtonProps) {
  const [syncing, setSyncing] = useState(false);

  const handleSync = useCallback(async () => {
    setSyncing(true);
    try {
      await triggerCalendarSync();
      onSyncStart?.();
    } finally {
      setSyncing(false);
    }
  }, [onSyncStart]);

  return (
    <Button variant="secondary" size="sm" onClick={handleSync} disabled={syncing}>
      {syncing ? "Syncing..." : "Sync Now"}
    </Button>
  );
}
