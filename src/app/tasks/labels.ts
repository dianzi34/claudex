import type { Task } from "@/domain/ports";

export const STATE_LABEL: Record<Task["workflow"]["state"], string> = {
  pending: "Pending",
  generating: "Writing",
  in_review: "In review",
  revising: "Revising",
  awaiting_human: "Awaiting owner",
  completed: "Approved",
  rejected: "Rejected",
};

export function roleSummary(task: Task): string {
  const mode = task.roleMode;
  return mode.kind === "fixed"
    ? `${mode.writer} writes, ${mode.reviewer} reviews`
    : `alternating, ${mode.first} writes first`;
}
