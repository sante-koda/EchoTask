"use client";

import { useState, useRef, useEffect } from "react";
import { User, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserOption {
  id: string;
  name: string;
  email: string;
}

interface TaskAssignmentSelectorProps {
  currentAssignee: { id: string; name: string } | null;
  users: UserOption[];
  onAssign: (userId: string) => void;
  isLoading?: boolean;
}

export function TaskAssignmentSelector({
  currentAssignee,
  users,
  onAssign,
  isLoading,
}: TaskAssignmentSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={isLoading}
        className="inline-flex items-center gap-2 rounded-md border border-border-primary bg-surface-1 px-3 py-2 text-sm text-text-primary hover:bg-surface-2 transition-colors disabled:opacity-50"
      >
        <User className="h-4 w-4 text-text-secondary" />
        <span>{currentAssignee?.name ?? "Unassigned"}</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 z-50 w-72 rounded-md border border-border-primary bg-bg-primary shadow-lg">
          <div className="p-2">
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-border-primary bg-surface-1 px-3 py-1.5 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-accent-primary"
            />
          </div>

          <div className="max-h-48 overflow-y-auto">
            <button
              onClick={() => {
                onAssign("");
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:bg-surface-2 transition-colors"
            >
              <User className="h-4 w-4" />
              <span>Unassign</span>
            </button>

            {filtered.map((user) => (
              <button
                key={user.id}
                onClick={() => {
                  onAssign(user.id);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between gap-2 px-3 py-2 text-sm hover:bg-surface-2 transition-colors",
                  currentAssignee?.id === user.id
                    ? "text-accent-primary"
                    : "text-text-primary",
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <User className="h-4 w-4 flex-shrink-0 text-text-secondary" />
                  <span className="truncate">{user.name}</span>
                </div>
                {currentAssignee?.id === user.id && (
                  <Check className="h-4 w-4 flex-shrink-0" />
                )}
              </button>
            ))}

            {filtered.length === 0 && (
              <p className="px-3 py-4 text-center text-sm text-text-secondary">
                No users found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
