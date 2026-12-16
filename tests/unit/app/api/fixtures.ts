import type { Actor, Role, Task, Version } from "@/domain/ports";
import { createTask } from "@/domain/tasks";
import { transition } from "@/domain/workflow";
import { InMemoryTaskRepository } from "@/infra/fakes/in-memory-task-repository";

export const NOW = "2026-12-15T10:00:00.000Z";
const CREATED = "2026-12-15T09:00:00.000Z";

export function member(
  role: Role,
  userId = `${role}-1`,
  teamId = "team-1",
): Actor {
  return { userId, teamId, role };
}

export const validBody = {
  title: "Release notes",
  description: "Write the release notes for v1.2",
  checklist: ["Mentions every merged PR", "Under 300 words"],
  maxRevisions: 2,
  roleMode: { kind: "alternate", first: "claude" },
} as const;

/** A fresh repository and a deps factory with a fixed clock and counted ids. */
export function setup() {
  const tasks = new InMemoryTaskRepository();
  let ids = 0;
  const deps = (actor: Actor | null) => ({
    actor,
    tasks,
    now: () => NOW,
    newId: () => {
      ids += 1;
      return `new-${ids}`;
    },
  });
  return { tasks, deps };
}

/** Saves a pending task owned by `owner` and returns it. */
export async function seedTask(
  tasks: InMemoryTaskRepository,
  owner: Actor,
  id = "task-1",
): Promise<Task> {
  const task = createTask(
    {
      title: `Task ${id}`,
      description: "Describe it",
      checklist: ["One item"],
      maxRevisions: 2,
      roleMode: { kind: "fixed", writer: "claude", reviewer: "codex" },
    },
    owner,
    { now: () => CREATED, newId: () => id },
  );
  return tasks.save(task);
}

/** Saves a task that has one reviewed version and waits for the owner. */
export async function seedAwaitingHuman(
  tasks: InMemoryTaskRepository,
  owner: Actor,
  id = "task-1",
): Promise<Task> {
  const pending = await seedTask(tasks, owner, id);
  let workflow = transition(pending.workflow, { type: "START_GENERATION" });
  workflow = transition(workflow, { type: "SUBMIT_RESULT", result: "Draft" });
  workflow = transition(workflow, { type: "REVIEW_APPROVE" });
  const version: Version = {
    index: 0,
    content: "Draft",
    writer: "claude",
    reviewer: "codex",
    verdicts: [{ itemId: "item-1", pass: true, reason: "ok" }],
    createdAt: CREATED,
  };
  return tasks.save({ ...pending, workflow, versions: [version] });
}

/** The error code of a handler result's body. */
export function codeOf(body: unknown): string | undefined {
  return (body as { error?: { code?: string } }).error?.code;
}

export type Deps = ReturnType<ReturnType<typeof setup>["deps"]>;

/** The `field` of a handler result's error body. */
export function fieldOf(body: unknown): string | undefined {
  return (body as { error?: { field?: string } }).error?.field;
}
