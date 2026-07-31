"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ListTodo, Check, X, Pencil, CheckCheck, Loader2,
  Mail, MailCheck, MailX, Eye, Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { SourceReference } from "./SourceReference";
import type { ExtractedTask } from "@/types/meeting";
import { getTaskEmailPreview, sendTaskEmail } from "@/services/meetings/ai-intelligence.service";

interface TasksListProps {
  tasks: ExtractedTask[];
  onUpdateItem?: (itemId: string, data: Record<string, unknown>) => void;
}

const statusStyles: Record<string, string> = {
  approved: "border-success/40 bg-success/5",
  rejected: "border-error/40 bg-error/5 opacity-60",
  draft: "",
};

export function TasksList({ tasks, onUpdateItem }: TasksListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [assignValues, setAssignValues] = useState<Record<string, { name: string; email: string }>>({});
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [emailFeedback, setEmailFeedback] = useState<Record<string, "sending" | "sent" | "failed">>({});

  const startEditing = (task: ExtractedTask) => {
    setEditingId(task.id);
    setEditValues({ title: task.title, description: task.description, owner: task.owner, deadline: task.deadline });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditValues({});
  };

  const saveEditing = (taskId: string) => {
    if (onUpdateItem) {
      onUpdateItem(taskId, editValues);
    }
    setEditingId(null);
    setEditValues({});
  };

  const getAssignValue = (taskId: string, field: "name" | "email") => {
    const v = assignValues[taskId];
    if (v) return v[field] ?? "";
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return "";
    return field === "name" ? (task.owner ?? "") : (task.assignee_email ?? "");
  };

  const setAssignValue = (taskId: string, field: "name" | "email", value: string) => {
    setAssignValues((prev) => ({
      ...prev,
      [taskId]: { ...prev[taskId], [field]: value },
    }));
  };

  const sendMutation = useMutation({
    mutationFn: ({ taskId, assignee_email, assignee_name }: { taskId: string; assignee_email: string; assignee_name: string }) =>
      sendTaskEmail(taskId, { assignee_email, assignee_name }),
    onSuccess: (_data, variables) => {
      setEmailFeedback((prev) => ({ ...prev, [variables.taskId]: "sent" }));
      setTimeout(() => setEmailFeedback((prev) => {
        const next = { ...prev };
        delete next[variables.taskId];
        return next;
      }), 3000);
    },
    onError: (_error, variables) => {
      setEmailFeedback((prev) => ({ ...prev, [variables.taskId]: "failed" }));
      setTimeout(() => setEmailFeedback((prev) => {
        const next = { ...prev };
        delete next[variables.taskId];
        return next;
      }), 5000);
    },
  });

  const handleSendEmail = useCallback(
    (taskId: string) => {
      const name = getAssignValue(taskId, "name");
      const email = getAssignValue(taskId, "email");
      if (!email) return;
      setEmailFeedback((prev) => ({ ...prev, [taskId]: "sending" }));
      sendMutation.mutate({ taskId, assignee_email: email, assignee_name: name });
    },
    [sendMutation, getAssignValue],
  );

  if (tasks.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <ListTodo className="h-4 w-4 text-ai-accent" />
        <h4 className="font-sans text-sm font-semibold text-text-primary">Tasks</h4>
        <span className="inline-flex items-center justify-center rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-secondary">
          {tasks.length}
        </span>
      </div>
      <div className="space-y-2">
        {tasks.map((task, i) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className={cn(
              "rounded-xl border border-border-primary bg-surface-1 p-4",
              statusStyles[task.status],
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-ai-accent/30 bg-ai-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-ai-accent">
                  Task
                </span>
              </div>

              {onUpdateItem && (
                <div className="flex items-center gap-1 shrink-0">
                  {task.status === "draft" && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateItem(task.id, { status: "approved" })}
                        className="rounded-md p-1 text-success hover:bg-success/10 transition-colors"
                        title="Approve"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateItem(task.id, { status: "rejected" })}
                        className="rounded-md p-1 text-error hover:bg-error/10 transition-colors"
                        title="Reject"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {task.status === "approved" && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
                      <CheckCheck className="h-3.5 w-3.5" />
                      Approved
                    </span>
                  )}
                  {task.status === "rejected" && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-error">
                      <X className="h-3.5 w-3.5" />
                      Rejected
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => startEditing(task)}
                    className="rounded-md p-1 text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {editingId === task.id ? (
              <div className="mt-3 space-y-2">
                <input
                  value={editValues.title ?? ""}
                  onChange={(e) => setEditValues((v) => ({ ...v, title: e.target.value }))}
                  className="w-full rounded-lg border border-border-primary bg-surface-2 p-2 text-sm font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  placeholder="Task title"
                />
                <textarea
                  value={editValues.description ?? ""}
                  onChange={(e) => setEditValues((v) => ({ ...v, description: e.target.value }))}
                  className="w-full rounded-lg border border-border-primary bg-surface-2 p-2 text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  rows={2}
                  placeholder="Description"
                />
                <div className="flex gap-2">
                  <input
                    value={editValues.owner ?? ""}
                    onChange={(e) => setEditValues((v) => ({ ...v, owner: e.target.value }))}
                    className="flex-1 rounded-lg border border-border-primary bg-surface-2 p-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                    placeholder="Assignee name"
                  />
                  <input
                    value={editValues.deadline ?? ""}
                    onChange={(e) => setEditValues((v) => ({ ...v, deadline: e.target.value }))}
                    className="flex-1 rounded-lg border border-border-primary bg-surface-2 p-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                    placeholder="Deadline"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="primary" size="sm" onClick={() => saveEditing(task.id)} disabled={!editValues.title?.trim()}>
                    <CheckCheck className="h-3.5 w-3.5" />
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={cancelEditing}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <h4 className="mt-3 text-sm font-semibold text-text-primary">{task.title}</h4>
                {task.description && (
                  <p className="mt-1 text-xs text-text-secondary">{task.description}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-text-secondary">
                  <span className="flex items-center gap-1">
                    Assignee: {task.owner || "Not assigned"}
                    {task.owner && task.email_status === "sent" && (
                      <MailCheck className="h-3.5 w-3.5 text-success" aria-label="Email sent" />
                    )}
                    {task.owner && task.email_status === "failed" && (
                      <MailX className="h-3.5 w-3.5 text-error" aria-label="Email failed" />
                    )}
                    {task.owner && task.email_status === "pending" && (
                      <Mail className="h-3.5 w-3.5 text-text-secondary" aria-label="Email pending" />
                    )}
                  </span>
                  <span>Deadline: {task.deadline || "Not detected"}</span>
                </div>
                <ConfidenceBadge score={task.confidence} className="mt-3" />
              </>
            )}

            <div className="mt-4 border-t border-border-primary pt-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[140px]">
                  <label className="mb-1 block text-[11px] font-medium text-text-secondary">Name</label>
                  <input
                    value={getAssignValue(task.id, "name")}
                    onChange={(e) => setAssignValue(task.id, "name", e.target.value)}
                    className="w-full rounded-lg border border-border-primary bg-surface-2 px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="flex-1 min-w-[180px]">
                  <label className="mb-1 block text-[11px] font-medium text-text-secondary">Email</label>
                  <input
                    value={getAssignValue(task.id, "email")}
                    onChange={(e) => setAssignValue(task.id, "email", e.target.value)}
                    className="w-full rounded-lg border border-border-primary bg-surface-2 px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                    placeholder="jane@example.com"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewId(previewId === task.id ? null : task.id)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                      previewId === task.id
                        ? "border-accent-primary bg-accent-soft text-accent-primary"
                        : "border-border-primary text-text-secondary hover:border-border-primary hover:text-text-primary",
                    )}
                  >
                    <Eye className="mr-1 inline h-3 w-3" />
                    Preview
                  </button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleSendEmail(task.id)}
                    disabled={!getAssignValue(task.id, "email") || emailFeedback[task.id] === "sending"}
                  >
                    {emailFeedback[task.id] === "sending" ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : emailFeedback[task.id] === "sent" ? (
                      <MailCheck className="h-3 w-3" />
                    ) : emailFeedback[task.id] === "failed" ? (
                      <MailX className="h-3 w-3" />
                    ) : (
                      <Send className="h-3 w-3" />
                    )}
                    {emailFeedback[task.id] === "sent" ? "Sent" : emailFeedback[task.id] === "failed" ? "Failed" : "Send"}
                  </Button>
                </div>
              </div>
            </div>

            {previewId === task.id && (
              <EmailPreview
                taskId={task.id}
                owner={getAssignValue(task.id, "name")}
                assigneeEmail={getAssignValue(task.id, "email")}
              />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function EmailPreview({
  taskId,
  owner,
  assigneeEmail,
}: {
  taskId: string;
  owner: string;
  assigneeEmail: string;
}) {
  const params: Record<string, string> = {};
  if (owner) params.owner = owner;
  if (assigneeEmail) params.assignee_email = assigneeEmail;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["task-email-preview", taskId, owner, assigneeEmail],
    queryFn: () => getTaskEmailPreview(taskId, Object.keys(params).length > 0 ? params : undefined),
    enabled: true,
  });

  if (isLoading) {
    return (
      <div className="mt-3 flex items-center justify-center rounded-lg border border-border-primary bg-surface-2 p-6">
        <Loader2 className="h-5 w-5 animate-spin text-text-secondary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mt-3 rounded-lg border border-border-primary bg-surface-2 p-4 text-center">
        <p className="text-xs text-text-secondary">Failed to load preview</p>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-border-primary bg-surface-2 overflow-hidden">
      <div className="flex items-center justify-between bg-surface-1 px-3 py-2 border-b border-border-primary">
        <span className="text-xs font-medium text-text-secondary">{data.subject}</span>
        <span className="text-[10px] text-text-secondary">To: {data.recipient_email || "—"}</span>
      </div>
      <div className="p-2 max-h-[400px] overflow-y-auto">
        <iframe
          srcDoc={data.html}
          className="w-full rounded border-0"
          title="Email preview"
          style={{ height: 320 }}
          sandbox=""
        />
      </div>
    </div>
  );
}
