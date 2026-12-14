/**
 * Shared contract suite for every TaskRepository (#32). Not a *.test.ts file:
 * each implementation runs it from its own test file, e.g.
 *   describeTaskRepositoryContract("in-memory", () => new InMemoryTaskRepository());
 * PrismaTaskRepository (#44) must pass the same suite.
 */
import { beforeEach, describe, expect, it } from "vitest";
import type { Task, TaskRepository } from "@/domain/ports";
import { createWorkflow } from "@/domain/workflow";

export function sampleTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    teamId: "team-1",
    ownerId: "user-owner",
    title: "README for ClaudeX",
    checklist: [
      { id: "item-1", text: "Under 300 words" },
      { id: "item-2", text: "Has a setup section" },
    ],
    roleMode: { kind: "alternate", first: "claude" },
    workflow: createWorkflow({
      description: "Write a README",
      acceptanceCriteria: ["Under 300 words", "Has a setup section"],
    }),
    versions: [],
    comments: [],
    createdAt: "2026-12-13T10:00:00.000Z",
    updatedAt: "2026-12-13T10:00:00.000Z",
    ...overrides,
  };
}

export function describeTaskRepositoryContract(
  name: string,
  make: () => TaskRepository | Promise<TaskRepository>,
): void {
  describe(`TaskRepository contract: ${name}`, () => {
    let repo: TaskRepository;

    beforeEach(async () => {
      repo = await make();
    });

    it("returns null for an unknown id", async () => {
      expect(await repo.get("missing")).toBeNull();
    });

    it("saves a task and reads it back equal", async () => {
      const task = sampleTask();
      expect(await repo.save(task)).toEqual(task);
      expect(await repo.get(task.id)).toEqual(task);
    });

    it("keeps versions, verdicts and comments", async () => {
      const task = sampleTask({
        versions: [
          {
            index: 0,
            content: "draft",
            writer: "claude",
            reviewer: "codex",
            verdicts: [{ itemId: "item-1", pass: false, reason: "too long" }],
            createdAt: "2026-12-13T10:01:00.000Z",
          },
        ],
        comments: [
          {
            id: "c-1",
            versionIndex: 0,
            authorId: "user-collab",
            body: "Add a license line?",
            suggestedItem: "Mentions the license",
            createdAt: "2026-12-13T10:02:00.000Z",
          },
        ],
      });
      await repo.save(task);
      expect(await repo.get(task.id)).toEqual(task);
    });

    it("replaces the stored task when saved again with the same id", async () => {
      await repo.save(sampleTask());
      const updated = sampleTask({
        title: "Renamed",
        updatedAt: "2026-12-13T11:00:00.000Z",
      });
      await repo.save(updated);
      expect(await repo.get("task-1")).toEqual(updated);
      expect(await repo.listByTeam("team-1")).toHaveLength(1);
    });

    it("lists only the team's tasks, newest first", async () => {
      await repo.save(
        sampleTask({ id: "old", createdAt: "2026-12-13T09:00:00.000Z" }),
      );
      await repo.save(
        sampleTask({ id: "new", createdAt: "2026-12-13T12:00:00.000Z" }),
      );
      await repo.save(sampleTask({ id: "other", teamId: "team-2" }));
      const ids = (await repo.listByTeam("team-1")).map((task) => task.id);
      expect(ids).toEqual(["new", "old"]);
      expect(await repo.listByTeam("team-3")).toEqual([]);
    });

    it("does not let callers change stored data by mutating returned values", async () => {
      await repo.save(sampleTask());
      const read = (await repo.get("task-1")) as { title: string };
      read.title = "mutated";
      expect((await repo.get("task-1"))?.title).toBe("README for ClaudeX");
    });
  });
}
