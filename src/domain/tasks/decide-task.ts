import { authorize, ForbiddenError } from "@/domain/auth";
import type { Actor, Task } from "@/domain/ports";
import { transition } from "@/domain/workflow";

/** Same shape as `ownerDecisionRequest`. */
export type OwnerDecision =
  | { readonly decision: "approve" }
  | { readonly decision: "reject"; readonly reason: string };

/** The owner's final decision on a task awaiting them (PRD AC-36). */
export function decideTask(
  task: Task,
  actor: Actor,
  decision: OwnerDecision,
  deps: { readonly now: () => string },
): Task {
  const target = { teamId: task.teamId, ownerId: task.ownerId };
  if (!authorize(actor, "task:decide", target)) {
    throw new ForbiddenError("task:decide");
  }
  const workflow = transition(
    task.workflow,
    decision.decision === "approve"
      ? { type: "OWNER_APPROVE" }
      : { type: "OWNER_REJECT", reason: decision.reason },
  );
  return Object.freeze({ ...task, workflow, updatedAt: deps.now() });
}
