"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  content: string;
  className?: string;
}

export function SummaryCard({ content, className }: SummaryCardProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className={cn("rounded-xl border border-border-primary bg-surface-2", className)}>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 px-4 py-3 text-left"
      >
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-accent-primary" />
        ) : (
          <ChevronRight className="h-4 w-4 text-accent-primary" />
        )}
        <FileText className="h-4 w-4 text-accent-primary" />
        <h4 className="font-sans text-sm font-semibold text-text-primary">Summary</h4>
      </button>
      {expanded && (
        <div className="px-4 pb-4">
          <p className="text-sm text-text-primary leading-relaxed">{content}</p>
        </div>
      )}
    </div>
  );
}
