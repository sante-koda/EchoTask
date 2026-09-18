import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface TeamMember {
  id: string;
  name: string;
  avatar?: string;
  task: string;
  status: "open" | "in_progress" | "completed";
}

interface TeamActivityListProps {
  members: TeamMember[];
}

const statusConfig = {
  open: { label: "Open", variant: "accent" as const },
  in_progress: { label: "In Progress", variant: "warning" as const },
  completed: { label: "Completed", variant: "success" as const },
};

export function TeamActivityList({ members }: TeamActivityListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold text-text-primary">
          Team Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {members.length > 0 ? (
          <div className="space-y-4">
            {members.map((member) => (
              <div key={member.id} className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={member.avatar} alt={member.name} />
                  <AvatarFallback className="bg-accent-soft text-xs font-medium text-accent-primary">
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text-primary">
                    {member.name}
                  </p>
                  <p className="truncate text-xs text-text-secondary">
                    Working on {member.task}
                  </p>
                </div>
                <Badge variant={statusConfig[member.status].variant}>
                  {statusConfig[member.status].label}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-text-muted">
            No team activity
          </p>
        )}
      </CardContent>
    </Card>
  );
}
