import type { Actor, Role, Task } from "@/domain/ports";
import { createTask } from "@/domain/tasks";
import { transition } from "@/domain/workflow";
import type { CreateTaskDeps, NewTaskInput } from "@/domain/tasks";

export const NOW = "2026-12-15T09:00:00.000Z";

export function actor(role: Role): Actor {
  return { userId: `${role}-1`, teamId: "team-1", role };
}

export function validInput(
  overrides: Partial<NewTaskInput> = {},
): NewTaskInput {
  return {
    title: "Release notes",
    description: "Write the release notes for v1.2",
    checklist: ["Mentions every merged PR", "Under 300 words"],
    maxRevisions: 2,
    roleMode: { kind: "alternate", first: "claude" },
    ...overrides,
  };
}

/** Deps that count how often a new id was asked for. */
export function deps(): CreateTaskDeps & { idCalls: () => number } {
  let calls = 0;
  return {
    now: () => NOW,
    newId: () => {
      calls += 1;
      return `task-${calls}`;
    },
    idCalls: () => calls,
  };
}

/** A task by `owner-1` that went through one round and waits for the owner. */
export function awaitingOwnerTask(): Task {
  const task = createTask(validInput(), actor("owner"), deps());
  let workflow = transition(task.workflow, { type: "START_GENERATION" });
  workflow = transition(workflow, { type: "SUBMIT_RESULT", result: "v0" });
  workflow = transition(workflow, { type: "REVIEW_APPROVE" });
  return {
    ...task,
    workflow,
    versions: [
      {
        index: 0,
        content: "v0",
        writer: "claude",
        reviewer: "codex",
        verdicts: [],
        createdAt: NOW,
      },
    ],
  };
}
