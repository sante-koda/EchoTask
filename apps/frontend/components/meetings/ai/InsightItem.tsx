"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Pencil, CheckCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { SourceReference } from "./SourceReference";
import { Button } from "@/components/ui/button";

export type InsightKind = "decision" | "risk" | "question" | "follow_up";

interface InsightItemProps {
  kind: InsightKind;
  itemId: string;
  text: string;
  confidence: number;
  timestamp?: string | null;
  segmentId?: string | null;
  index?: number;
  className?: string;
  status?: "draft" | "approved" | "rejected";
  onUpdate?: (itemId: string, data: Record<string, unknown>) => void;
  isPending?: boolean;
}

const kindLabels: Record<InsightKind, string> = {
  decision: "Decision",
  risk: "Risk",
  question: "Question",
  follow_up: "Follow-up",
};

const kindColors: Record<InsightKind, string> = {
  decision: "text-accent-primary bg-accent-soft border-accent-primary/30",
  risk: "text-warning bg-warning/10 border-warning/30",
  question: "text-info bg-info/10 border-info/30",
  follow_up: "text-ai-accent bg-ai-accent/10 border-ai-accent/30",
};

const statusStyles: Record<string, string> = {
  approved: "border-success/40 bg-success/5",
  rejected: "border-error/40 bg-error/5 opacity-60",
  draft: "",
};

export function InsightItem({
  kind,
  itemId,
  text,
  confidence,
  timestamp,
  segmentId,
  index = 0,
  className,
  status,
  onUpdate,
  isPending,
}: InsightItemProps) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(text);

  const handleSave = () => {
    if (editText.trim() && editText !== text && onUpdate) {
      const field = kind === "risk" ? "description" : "content";
      onUpdate(itemId, { [field]: editText.trim() });
    }
    setEditing(false);
  };

  const handleCancel = () => {
    setEditText(text);
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={cn(
        "rounded-xl border border-border-primary bg-surface-1 p-4",
        status && statusStyles[status],
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
            kindColors[kind],
          )}
        >
          {kindLabels[kind]}
        </span>

        {status && onUpdate && (
          <div className="flex items-center gap-1 shrink-0">
            {status === "draft" && (
              <>
                <button
                  type="button"
                  onClick={() => onUpdate(itemId, { status: "approved" })}
                  disabled={isPending}
                  className="rounded-md p-1 text-success hover:bg-success/10 transition-colors disabled:opacity-50"
                  title="Approve"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(itemId, { status: "rejected" })}
                  disabled={isPending}
                  className="rounded-md p-1 text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                  title="Reject"
                >
                  <X className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { setEditText(text); setEditing(true); }}
                  disabled={isPending}
                  className="rounded-md p-1 text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors disabled:opacity-50"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </>
            )}
            {status === "approved" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
                <CheckCheck className="h-3.5 w-3.5" />
                Approved
              </span>
            )}
            {status === "rejected" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-error">
                <X className="h-3.5 w-3.5" />
                Rejected
              </span>
            )}
            {isPending && <Loader2 className="h-4 w-4 animate-spin text-text-secondary" />}
          </div>
        )}
      </div>

      {editing ? (
        <div className="mt-3 space-y-2">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full rounded-lg border border-border-primary bg-surface-2 p-2 text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-accent-primary"
            rows={3}
          />
          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleSave} disabled={!editText.trim()}>
              <CheckCheck className="h-3.5 w-3.5" />
              Save
            </Button>
            <Button variant="ghost" size="sm" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-text-primary leading-relaxed">{editText}</p>
      )}

      <ConfidenceBadge score={confidence} className="mt-3" />

      {(timestamp || segmentId) && (
        <SourceReference
          timestamp={timestamp}
          segmentId={segmentId}
          className="mt-2"
        />
      )}
    </motion.div>
  );
}
