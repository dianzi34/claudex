import type { Actor, RoleMode, Task } from "@/domain/ports";
import { authorize, ForbiddenError } from "@/domain/auth";
import { createWorkflow } from "@/domain/workflow";

/** A validated create-task request (same shape as `createTaskRequest`). */
export interface NewTaskInput {
  readonly title: string;
  readonly description: string;
  readonly checklist: readonly string[];
  readonly maxRevisions: number;
  readonly roleMode: RoleMode;
}

export interface CreateTaskDeps {
  /** Current time as ISO 8601. */
  readonly now: () => string;
  /** A new unique task id. */
  readonly newId: () => string;
}

/** Builds a new pending task (PRD AC-33 … AC-34); the caller saves it. */
export function createTask(
  input: NewTaskInput,
  actor: Actor,
  deps: CreateTaskDeps,
): Task {
  if (!authorize(actor, "task:create", { teamId: actor.teamId })) {
    throw new ForbiddenError("task:create");
  }
  const now = deps.now();
  return Object.freeze({
    id: deps.newId(),
    teamId: actor.teamId,
    ownerId: actor.userId,
    title: input.title,
    checklist: Object.freeze(
      input.checklist.map((text, i) =>
        Object.freeze({ id: `item-${i + 1}`, text }),
      ),
    ),
    roleMode: input.roleMode,
    workflow: createWorkflow({
      description: input.description,
      acceptanceCriteria: input.checklist,
      maxRevisions: input.maxRevisions,
    }),
    versions: Object.freeze([]),
    comments: Object.freeze([]),
    createdAt: now,
    updatedAt: now,
  });
}
