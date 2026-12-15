import type { Actor, Role } from "@/domain/ports";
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
