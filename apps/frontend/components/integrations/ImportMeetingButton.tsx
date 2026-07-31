"use client";

import { useCallback, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { importGoogleMeeting } from "@/services/integration.service";

interface ImportMeetingButtonProps {
  meetingId: string;
  onImportComplete: () => void;
}

export function ImportMeetingButton({ meetingId, onImportComplete }: ImportMeetingButtonProps) {
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImport = useCallback(async () => {
    setImporting(true);
    setError(null);
    try {
      const result = await importGoogleMeeting(meetingId);
      setImported(result.meeting_id);
      onImportComplete();
    } catch {
      setError("Failed to import meeting");
      setImporting(false);
    }
  }, [meetingId, onImportComplete]);

  if (imported) {
    return (
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1 text-xs text-success">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Imported
        </span>
        <Link
          href={`/app/meetings/${imported}`}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-border-primary bg-transparent px-4 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-2 transition-all"
        >
          Open Meeting
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="primary"
        size="sm"
        onClick={handleImport}
        disabled={importing}
      >
        {importing ? "Importing..." : "Import"}
      </Button>
      {error && <span className="text-xs text-error">{error}</span>}
    </div>
  );
}
