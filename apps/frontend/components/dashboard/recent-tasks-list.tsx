import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FileText, Plus } from "lucide-react";
import Link from "next/link";

interface Task {
  id: string;
  title: string;
  deadline?: string | null;
}

interface RecentTasksListProps {
  tasks: Task[];
}

export function RecentTasksList({ tasks }: RecentTasksListProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold text-text-primary">
          Recent Tasks
        </CardTitle>
        <Link href="/app/meetings?new=1">
          <Button variant="secondary" size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New Meeting
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {tasks.length > 0 ? (
          <div className="space-y-0">
            {tasks.slice(0, 5).map((task, index) => (
              <div key={task.id}>
                <div className="flex items-center gap-3 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-radius-md bg-accent-soft">
                    <FileText className="h-4 w-4 text-accent-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text-primary">
                      {task.title}
                    </p>
                    {task.deadline && (
                      <p className="mt-0.5 text-xs text-text-secondary">
                        Due{" "}
                        {new Date(task.deadline).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                </div>
                {index < Math.min(tasks.length, 5) - 1 && <Separator />}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-text-muted">
            No tasks yet
          </p>
        )}
      </CardContent>
    </Card>
  );
}
