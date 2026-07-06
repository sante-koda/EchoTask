export const sampleMeeting = {
  id: "mtg-001",
  title: "Q4 Planning — Product Team",
  date: "Dec 10, 2025",
  duration: "42 min",
  participants: ["Alice Chen", "Bob Martinez", "Carol Singh", "David Kim"],
};

export const sampleTranscript = [
  { speaker: "Alice Chen", text: "Let's review the Q4 roadmap priorities.", time: "00:01:15" },
  { speaker: "Bob Martinez", text: "I think we should focus on the onboarding flow first.", time: "00:02:30" },
  { speaker: "Carol Singh", text: "Agreed. The current drop-off rate is 40%.", time: "00:03:45" },
  { speaker: "David Kim", text: "I can take ownership of the redesign.", time: "00:05:10" },
  { speaker: "Alice Chen", text: "Great. Let's set a deadline for the end of next week.", time: "00:06:20" },
];

export const sampleTasks = [
  { title: "Design new onboarding flow", assignee: "David Kim", deadline: "Dec 20", status: "in-progress" as const, confidence: 94 },
  { title: "Update API documentation", assignee: "Carol Singh", deadline: "Dec 22", status: "open" as const, confidence: 88 },
  { title: "User testing session for Q4 features", assignee: "Bob Martinez", deadline: "Dec 18", status: "open" as const, confidence: 91 },
  { title: "Deploy analytics dashboard", assignee: "Alice Chen", deadline: "Jan 5", status: "open" as const, confidence: 85 },
];

export const sampleDecisions = [
  { text: "Postpone microservices migration to Q1 2026", confidence: 96 },
  { text: "Adopt new design system for all Q4 features", confidence: 92 },
];

export const sampleRisks = [
  { text: "Third-party API deprecation may affect timeline", severity: "high" as const, confidence: 78 },
  { text: "Team capacity may be insufficient for all Q4 goals", severity: "medium" as const, confidence: 82 },
];

export const sampleNotifications = [
  { title: "Task assigned: Design new onboarding flow", meeting: "Q4 Planning", time: "2 hours ago", read: false },
  { title: "Meeting summary ready: Q4 Planning", meeting: "Q4 Planning", time: "3 hours ago", read: false },
  { title: "Deadline reminder: API docs due Dec 22", meeting: "Q4 Planning", time: "1 day ago", read: true },
];
