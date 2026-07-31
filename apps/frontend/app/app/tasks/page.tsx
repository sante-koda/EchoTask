"use client";

import { TaskDashboard } from "@/components/tasks/TaskDashboard";
import { PageTransition } from "@/components/layout/PageTransition";

export default function TasksPage() {
  return (
    <PageTransition>
      <TaskDashboard />
    </PageTransition>
  );
}
