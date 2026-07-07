"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Calendar,
  Clock,
  FileText,
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Video,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ApiResponse } from "@/types/auth";
import type { CreateMeetingRequest, Meeting, PaginatedData } from "@/types/meeting";
import api from "@/lib/api";

const statusColors: Record<Meeting["status"], string> = {
  draft: "bg-surface-2 text-text-secondary border-border-primary",
  scheduled: "bg-accent-soft text-accent-primary border-accent-primary/30",
  recording: "bg-error/10 text-error border-error/30",
  processing: "bg-warning/10 text-warning border-warning/30",
  completed: "bg-success/10 text-success border-success/30",
  archived: "bg-surface-2 text-text-secondary border-border-strong",
};

const typeIcons: Record<Meeting["meeting_type"], typeof Video> = {
  instant: Video,
  scheduled: Calendar,
  imported: FileText,
};

const filterOptions = [
  { label: "All", value: null },
  { label: "Draft", value: "draft" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Recording", value: "recording" },
  { label: "Processing", value: "processing" },
  { label: "Completed", value: "completed" },
  { label: "Archived", value: "archived" },
] as const;

function MeetingCard({ meeting }: { meeting: Meeting }) {
  const TypeIcon = typeIcons[meeting.meeting_type];

  return (
    <div className="group rounded-xl border border-border-primary bg-surface-1 p-5 shadow-sm transition-all duration-150 hover:shadow-md hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-base font-semibold text-text-primary truncate">
            {meeting.title}
          </h3>
          {meeting.description && (
            <p className="mt-1 text-sm text-text-secondary line-clamp-2">
              {meeting.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
            statusColors[meeting.status],
          )}
        >
          {meeting.status}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-border-primary bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
          <TypeIcon className="h-3 w-3" />
          {meeting.meeting_type}
        </span>
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <Clock className="h-3.5 w-3.5 flex-shrink-0" />
          <span>Created {format(new Date(meeting.created_at), "MMM d, yyyy")}</span>
        </div>
        {meeting.scheduled_start && (
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
            <span>
              {format(new Date(meeting.scheduled_start), "MMM d, yyyy h:mm a")}
            </span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <MessageSquare className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{meeting.owner_name}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Link href={`/app/meetings/${meeting.id}`} className="w-full">
          <Button variant="secondary" size="sm" className="w-full">
            Open Meeting
          </Button>
        </Link>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border-primary bg-surface-1 p-5 shadow-sm">
      <div className="h-5 w-3/4 rounded-md bg-surface-2 animate-pulse" />
      <div className="mt-2 h-4 w-full rounded-md bg-surface-2 animate-pulse" />
      <div className="mt-4 flex gap-2">
        <div className="h-5 w-16 rounded-full bg-surface-2 animate-pulse" />
        <div className="h-5 w-16 rounded-full bg-surface-2 animate-pulse" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3.5 w-1/2 rounded-md bg-surface-2 animate-pulse" />
        <div className="h-3.5 w-2/3 rounded-md bg-surface-2 animate-pulse" />
        <div className="h-3.5 w-1/3 rounded-md bg-surface-2 animate-pulse" />
      </div>
      <div className="mt-4 h-9 w-full rounded-md bg-surface-2 animate-pulse" />
    </div>
  );
}

function NewMeetingDialog({
  open,
  onClose,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateMeetingRequest) => void;
  isPending: boolean;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [meetingType, setMeetingType] = useState<Meeting["meeting_type"]>("instant");
  const [scheduledStart, setScheduledStart] = useState("");
  const [scheduledEnd, setScheduledEnd] = useState("");
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isScheduled = meetingType === "scheduled";

  function validate() {
    const newErrors: Record<string, string> = {};
    if (!title || title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }
    if (title.length > 200) {
      newErrors.title = "Title must be 200 characters or fewer";
    }
    if (description.length > 5000) {
      newErrors.description = "Description must be 5000 characters or fewer";
    }
    if (isScheduled) {
      if (!scheduledStart) {
        newErrors.scheduledStart = "Scheduled start is required";
      }
      if (!scheduledEnd) {
        newErrors.scheduledEnd = "Scheduled end is required";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const payload: CreateMeetingRequest = {
      title: title.trim(),
      description: description.trim() || undefined,
      meeting_type: meetingType,
      timezone,
    };
    if (isScheduled) {
      payload.scheduled_start = new Date(scheduledStart).toISOString();
      payload.scheduled_end = new Date(scheduledEnd).toISOString();
    }
    onSubmit(payload);
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setMeetingType("instant");
    setScheduledStart("");
    setScheduledEnd("");
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    setErrors({});
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={handleClose} />
      <div className="relative z-50 w-full max-w-lg rounded-xl border border-border-primary bg-surface-1 p-6 shadow-lg mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-text-primary">New Meeting</h2>
          <button
            onClick={handleClose}
            className="rounded-md p-1 text-text-secondary hover:text-text-primary hover:bg-accent-soft/50 transition-all duration-150"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">
              Title <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Q4 Planning"
              className={cn(
                "w-full rounded-md border bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-1",
                errors.title
                  ? "border-error focus:ring-error"
                  : "border-border-primary focus:border-accent-primary focus:ring-accent-primary",
              )}
            />
            {errors.title && <p className="mt-1 text-xs text-error">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Meeting agenda and goals..."
              rows={3}
              className={cn(
                "w-full rounded-md border bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-1 resize-none",
                errors.description
                  ? "border-error focus:ring-error"
                  : "border-border-primary focus:border-accent-primary focus:ring-accent-primary",
              )}
            />
            {errors.description && <p className="mt-1 text-xs text-error">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Meeting Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(["instant", "scheduled", "imported"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMeetingType(type)}
                  className={cn(
                    "rounded-md border px-3 py-2 text-xs font-medium capitalize transition-all duration-150",
                    meetingType === type
                      ? "border-accent-primary bg-accent-soft text-accent-primary"
                      : "border-border-primary bg-surface-2 text-text-secondary hover:border-border-strong hover:text-text-primary",
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {isScheduled && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Start <span className="text-error">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={scheduledStart}
                  onChange={(e) => setScheduledStart(e.target.value)}
                  className={cn(
                    "w-full rounded-md border bg-surface-2 px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1",
                    errors.scheduledStart
                      ? "border-error focus:ring-error"
                      : "border-border-primary focus:border-accent-primary focus:ring-accent-primary",
                  )}
                />
                {errors.scheduledStart && (
                  <p className="mt-1 text-xs text-error">{errors.scheduledStart}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  End <span className="text-error">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={scheduledEnd}
                  onChange={(e) => setScheduledEnd(e.target.value)}
                  className={cn(
                    "w-full rounded-md border bg-surface-2 px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1",
                    errors.scheduledEnd
                      ? "border-error focus:ring-error"
                      : "border-border-primary focus:border-accent-primary focus:ring-accent-primary",
                  )}
                />
                {errors.scheduledEnd && (
                  <p className="mt-1 text-xs text-error">{errors.scheduledEnd}</p>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-md border border-border-primary bg-surface-2 px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary"
            >
              {Intl.supportedValuesOf?.("timeZone")?.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              )) || <option value="UTC">UTC</option>}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Meeting
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MeetingsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    params.set("page", String(page));
    return params.toString();
  }, [search, statusFilter, page]);

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["meetings", queryParams],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PaginatedData<Meeting>>>(
        `/api/meetings/?${queryParams}`,
      );
      return res.data;
    },
  });

  const meetings = response?.data?.results ?? [];
  const totalCount = response?.data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / 20));

  const createMutation = useMutation({
    mutationFn: async (data: CreateMeetingRequest) => {
      const res = await api.post<ApiResponse<Meeting>>("/api/meetings/", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      setDialogOpen(false);
      setPage(1);
    },
  });

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleFilter(value: string | null) {
    setStatusFilter(value);
    setPage(1);
  }

  function handlePage(newPage: number) {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-text-primary">Meetings</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {totalCount} {totalCount === 1 ? "meeting" : "meetings"} total
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          New Meeting
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by title..."
          className="w-full rounded-md border border-border-primary bg-surface-1 py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {filterOptions.map((option) => (
          <button
            key={option.label}
            onClick={() => handleFilter(option.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150",
              statusFilter === option.value
                ? "border-accent-primary bg-accent-soft text-accent-primary"
                : "border-border-primary bg-surface-1 text-text-secondary hover:border-border-strong hover:text-text-primary",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
          <RefreshCw className="h-10 w-10 text-text-secondary" />
          <h3 className="mt-4 text-base font-semibold text-text-primary">
            Failed to load meetings
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Something went wrong. Please try again.
          </p>
          <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && meetings.length === 0 && !search && !statusFilter && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
          <MessageSquare className="h-12 w-12 text-text-secondary" />
          <h3 className="mt-4 text-base font-semibold text-text-primary">
            No meetings yet
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Create your first meeting to get started.
          </p>
          <Button className="mt-4" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Create your first meeting
          </Button>
        </div>
      )}

      {!isLoading && !isError && meetings.length === 0 && (search || statusFilter) && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-surface-1 p-12">
          <Search className="h-10 w-10 text-text-secondary" />
          <h3 className="mt-4 text-base font-semibold text-text-primary">
            No meetings match your search
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Try adjusting your search or filter.
          </p>
        </div>
      )}

      {!isLoading && !isError && meetings.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {meetings.map((meeting) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => handlePage(page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-text-secondary px-3">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => handlePage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      <NewMeetingDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={(data) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />
    </div>
  );
}
