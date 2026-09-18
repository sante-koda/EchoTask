"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface TaskCompletionRingProps {
  completed: number;
  inProgress: number;
  open: number;
}

export function TaskCompletionRing({
  completed,
  inProgress,
  open,
}: TaskCompletionRingProps) {
  const total = completed + inProgress + open;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const data = [
    { name: "Completed", value: completed, color: "#27AE60" },
    { name: "In Progress", value: inProgress, color: "#E2B93B" },
    { name: "Open", value: open, color: "#2F80ED" },
  ].filter((d) => d.value > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold text-text-primary">
          Task Completion
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className="relative h-[180px] w-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-bold text-text-primary">
                {percentage}%
              </span>
              <span className="text-xs text-text-secondary">
                Tasks completed
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#2F80ED]" />
              <span className="text-xs text-text-secondary">Open</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#E2B93B]" />
              <span className="text-xs text-text-secondary">In Progress</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#27AE60]" />
              <span className="text-xs text-text-secondary">Completed</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
