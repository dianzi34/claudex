import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/domain/auth";
import { createTask } from "@/domain/tasks";
import { actor, deps, NOW, validInput } from "./fixtures";

describe("AC-33 owners and admins create a pending task", () => {
  it.each(["owner", "admin"] as const)(
    "AC-33 builds the task for a %s",
    (role) => {
      const a = actor(role);
      const task = createTask(validInput(), a, deps());

      expect(task).toEqual({
        id: "task-1",
        teamId: "team-1",
        ownerId: a.userId,
        title: "Release notes",
        checklist: [
          { id: "item-1", text: "Mentions every merged PR" },
          { id: "item-2", text: "Under 300 words" },
        ],
        roleMode: { kind: "alternate", first: "claude" },
        workflow: expect.objectContaining({
          state: "pending",
          description: "Write the release notes for v1.2",
          acceptanceCriteria: ["Mentions every merged PR", "Under 300 words"],
          maxRevisions: 2,
        }),
        versions: [],
        comments: [],
        createdAt: NOW,
        updatedAt: NOW,
      });
    },
  );

  it("AC-33 keeps a fixed role mode as given", () => {
    const roleMode = {
      kind: "fixed",
      writer: "codex",
      reviewer: "claude",
    } as const;
    const task = createTask(validInput({ roleMode }), actor("owner"), deps());
    expect(task.roleMode).toEqual(roleMode);
  });

  it("AC-33 returns a frozen task and leaves the input unchanged", () => {
    const input = validInput();
    const before = structuredClone(input);
    const task = createTask(input, actor("owner"), deps());
    expect(Object.isFrozen(task)).toBe(true);
    expect(Object.isFrozen(task.checklist)).toBe(true);
    expect(input).toEqual(before);
  });
});

describe("AC-34 collaborators cannot create tasks", () => {
  it("AC-34 throws ForbiddenError for task:create", () => {
    expect(() =>
      createTask(validInput(), actor("collaborator"), deps()),
    ).toThrow(ForbiddenError);
    try {
      createTask(validInput(), actor("collaborator"), deps());
    } catch (error) {
      expect(error).toMatchObject({ action: "task:create" });
    }
  });

  it("AC-34 does not ask for a new id", () => {
    const d = deps();
    expect(() => createTask(validInput(), actor("collaborator"), d)).toThrow();
    expect(d.idCalls()).toBe(0);
  });
});
