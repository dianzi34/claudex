import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Actor, Task } from "@/domain/ports";
import { getContainer } from "@/infra/container";
import { awaitingOwnerTask } from "../tasks/fixtures";

let signedIn: Actor | null = null;
vi.mock("@/infra/auth/current-actor", () => ({
  currentActor: async () => signedIn,
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const { commentAction, decideAction } =
  await import("@/app/tasks/[id]/actions");

const owner: Actor = { userId: "owner-1", teamId: "team-1", role: "owner" };
const collaborator: Actor = {
  userId: "collaborator-1",
  teamId: "team-1",
  role: "collaborator",
};

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

async function stored(): Promise<Task> {
  const task = await getContainer().tasks.get(awaitingOwnerTask().id);
  if (!task) throw new Error("task missing");
  return task;
}

beforeEach(async () => {
  signedIn = null;
  await getContainer().tasks.save(awaitingOwnerTask());
});

describe("decideAction (issue #36: the server refuses non-owners)", () => {
  it("lets the owner approve", async () => {
    signedIn = owner;
    const state = await decideAction(
      "task-1",
      {},
      form({ decision: "approve" }),
    );
    expect(state).toEqual({ done: 1 });
    expect((await stored()).workflow.state).toBe("completed");
  });

  it("refuses a collaborator who calls the action directly", async () => {
    signedIn = collaborator;
    const state = await decideAction(
      "task-1",
      {},
      form({ decision: "approve" }),
    );
    expect(state.error).toBe("You are not allowed to do that.");
    expect((await stored()).workflow.state).toBe("awaiting_human");
  });

  it("needs a reason to reject", async () => {
    signedIn = owner;
    const state = await decideAction(
      "task-1",
      {},
      form({ decision: "reject", reason: " " }),
    );
    expect(state.error).toBe("Rejecting needs a reason.");
  });

  it("reports a workflow error, e.g. deciding twice", async () => {
    signedIn = owner;
    await decideAction("task-1", {}, form({ decision: "approve" }));
    const state = await decideAction(
      "task-1",
      {},
      form({ decision: "approve" }),
    );
    expect(state.error).toMatch(/not allowed in state completed/);
  });

  it("treats signed-out users and unknown tasks as not found", async () => {
    expect(
      (await decideAction("task-1", {}, form({ decision: "approve" }))).error,
    ).toBe("Task not found.");
    signedIn = owner;
    expect(
      (await decideAction("nope", {}, form({ decision: "approve" }))).error,
    ).toBe("Task not found.");
  });
});

describe("commentAction", () => {
  it("lets a collaborator comment and suggest a checklist item", async () => {
    signedIn = collaborator;
    const state = await commentAction(
      "task-1",
      {},
      form({ versionIndex: "0", body: "Nice", suggestedItem: "Has a title" }),
    );
    expect(state).toEqual({ done: 1 });
    expect((await stored()).comments).toMatchObject([
      {
        authorId: "collaborator-1",
        body: "Nice",
        suggestedItem: "Has a title",
      },
    ]);
  });

  it("refuses an empty comment", async () => {
    signedIn = collaborator;
    const state = await commentAction(
      "task-1",
      {},
      form({ versionIndex: "0", body: "" }),
    );
    expect(state.error).toMatch(/Write a comment/);
  });

  it("reports a version that does not exist", async () => {
    signedIn = owner;
    const state = await commentAction(
      "task-1",
      {},
      form({ versionIndex: "5", body: "Hi" }),
    );
    expect(state.error).toBe("There is no such version");
  });
});
