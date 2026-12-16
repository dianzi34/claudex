import { describe, expect, it } from "vitest";
import {
  getTask,
  listTasks,
  postComment,
  postDecision,
  postTask,
} from "@/app/api/_lib/task-handlers";
import type { Task } from "@/domain/ports";
import {
  codeOf,
  fieldOf,
  member,
  NOW,
  seedAwaitingHuman,
  seedTask,
  setup,
  validBody,
  type Deps,
} from "./fixtures";

describe("AC-38 signed-out requests get 401", () => {
  it.each([
    ["listTasks", (d: Deps) => listTasks(d)],
    ["getTask", (d: Deps) => getTask(d, "task-1")],
    ["postTask", (d: Deps) => postTask(d, validBody)],
    [
      "postDecision",
      (d: Deps) => postDecision(d, "task-1", { decision: "approve" }),
    ],
    [
      "postComment",
      (d: Deps) => postComment(d, "task-1", { versionIndex: 0, body: "Nice" }),
    ],
  ])(
    "AC-38 %s returns 401 UNAUTHENTICATED and changes nothing",
    async (_, call) => {
      const { tasks, deps } = setup();
      const before = await seedAwaitingHuman(tasks, member("owner"));

      const result = await call(deps(null));

      expect(result.status).toBe(401);
      expect(codeOf(result.body)).toBe("UNAUTHENTICATED");
      expect(await tasks.get("task-1")).toEqual(before);
      expect(await tasks.listByTeam("team-1")).toHaveLength(1);
    },
  );
});

describe("AC-39 list and get only the actor's team's tasks", () => {
  it("AC-39 listTasks returns 200 with only the actor's team's tasks", async () => {
    const { tasks, deps } = setup();
    const mine = await seedTask(tasks, member("owner"), "task-1");
    await seedTask(tasks, member("owner", "other-owner", "team-2"), "task-2");

    const result = await listTasks(deps(member("collaborator")));

    expect(result.status).toBe(200);
    expect(result.body).toEqual({ tasks: [mine] });
  });

  it("AC-39 getTask returns 200 with a task of the actor's team", async () => {
    const { tasks, deps } = setup();
    const task = await seedTask(tasks, member("owner"));

    const result = await getTask(deps(member("collaborator")), "task-1");

    expect(result).toEqual({ status: 200, body: { task } });
  });

  it("AC-39 getTask returns 403 FORBIDDEN for another team's task, without the task", async () => {
    const { tasks, deps } = setup();
    await seedTask(tasks, member("owner", "other-owner", "team-2"));

    const result = await getTask(deps(member("admin")), "task-1");

    expect(result.status).toBe(403);
    expect(codeOf(result.body)).toBe("FORBIDDEN");
    expect(result.body).not.toHaveProperty("task");
  });

  it("AC-39 getTask returns 404 NOT_FOUND for an unknown id", async () => {
    const { deps } = setup();

    const result = await getTask(deps(member("owner")), "missing");

    expect(result.status).toBe(404);
    expect(codeOf(result.body)).toBe("NOT_FOUND");
  });
});

describe("AC-40 owners and admins create tasks through createTask", () => {
  it.each(["owner", "admin"] as const)(
    "AC-40 a valid body from an %s is saved and returned as 201",
    async (role) => {
      const { tasks, deps } = setup();
      const actor = member(role);

      const result = await postTask(deps(actor), validBody);

      expect(result.status).toBe(201);
      const { task } = result.body as { task: Task };
      expect(task).toMatchObject({
        id: "new-1",
        teamId: actor.teamId,
        ownerId: actor.userId,
        title: validBody.title,
        createdAt: NOW,
      });
      expect(task.workflow.state).toBe("pending");
      expect(await tasks.get("new-1")).toEqual(task);
    },
  );

  it("AC-40 a collaborator gets 403 FORBIDDEN, checked before the body", async () => {
    const { tasks, deps } = setup();

    const result = await postTask(deps(member("collaborator")), { title: "" });

    expect(result.status).toBe(403);
    expect(codeOf(result.body)).toBe("FORBIDDEN");
    expect(await tasks.listByTeam("team-1")).toEqual([]);
  });

  it.each([
    ["title", { ...validBody, title: "   " }],
    ["checklist", { ...validBody, checklist: [] }],
    ["maxRevisions", { ...validBody, maxRevisions: 0 }],
    [
      "roleMode",
      {
        ...validBody,
        roleMode: { kind: "fixed", writer: "claude", reviewer: "claude" },
      },
    ],
  ])(
    "AC-40 a body with a bad %s returns 400 VALIDATION_ERROR and saves nothing",
    async (field, body) => {
      const { tasks, deps } = setup();

      const result = await postTask(deps(member("owner")), body);

      expect(result.status).toBe(400);
      expect(codeOf(result.body)).toBe("VALIDATION_ERROR");
      expect(fieldOf(result.body)).toBe(field);
      expect(await tasks.listByTeam("team-1")).toEqual([]);
    },
  );

  it("AC-40 a body that isn't an object returns 400 VALIDATION_ERROR", async () => {
    const { tasks, deps } = setup();

    const result = await postTask(deps(member("owner")), null);

    expect(result.status).toBe(400);
    expect(codeOf(result.body)).toBe("VALIDATION_ERROR");
    expect(await tasks.listByTeam("team-1")).toEqual([]);
  });
});

describe("AC-42 the task owner approves or rejects", () => {
  it("AC-42 approve moves awaiting_human to completed and saves it", async () => {
    const { tasks, deps } = setup();
    const owner = member("owner");
    await seedAwaitingHuman(tasks, owner);

    const result = await postDecision(deps(owner), "task-1", {
      decision: "approve",
    });

    expect(result.status).toBe(200);
    const { task } = result.body as { task: Task };
    expect(task.workflow.state).toBe("completed");
    expect(task.updatedAt).toBe(NOW);
    expect(await tasks.get("task-1")).toEqual(task);
  });

  it("AC-42 reject moves awaiting_human to rejected and stores the reason", async () => {
    const { tasks, deps } = setup();
    const owner = member("owner");
    await seedAwaitingHuman(tasks, owner);

    const result = await postDecision(deps(owner), "task-1", {
      decision: "reject",
      reason: "Too long",
    });

    expect(result.status).toBe(200);
    const stored = await tasks.get("task-1");
    expect(stored?.workflow.state).toBe("rejected");
    expect(stored?.workflow.rejectionReason).toBe("Too long");
  });

  it("AC-42 a blank reason returns 400 VALIDATION_ERROR and changes nothing", async () => {
    const { tasks, deps } = setup();
    const owner = member("owner");
    const before = await seedAwaitingHuman(tasks, owner);

    const result = await postDecision(deps(owner), "task-1", {
      decision: "reject",
      reason: "   ",
    });

    expect(result.status).toBe(400);
    expect(codeOf(result.body)).toBe("VALIDATION_ERROR");
    expect(fieldOf(result.body)).toBe("reason");
    expect(await tasks.get("task-1")).toEqual(before);
  });

  it("AC-42 a task that isn't awaiting_human returns 409 INVALID_TRANSITION and changes nothing", async () => {
    const { tasks, deps } = setup();
    const owner = member("owner");
    const before = await seedTask(tasks, owner);

    const result = await postDecision(deps(owner), "task-1", {
      decision: "approve",
    });

    expect(result.status).toBe(409);
    expect(codeOf(result.body)).toBe("INVALID_TRANSITION");
    expect(await tasks.get("task-1")).toEqual(before);
  });

  it.each([
    ["another owner", member("owner", "owner-2")],
    ["an admin", member("admin")],
    ["a collaborator", member("collaborator")],
    ["the owner's id in another team", member("owner", "owner-1", "team-2")],
  ])("AC-42 %s gets 403 FORBIDDEN and nothing changes", async (_, actor) => {
    const { tasks, deps } = setup();
    const before = await seedAwaitingHuman(tasks, member("owner"));

    const result = await postDecision(deps(actor), "task-1", {
      decision: "approve",
    });

    expect(result.status).toBe(403);
    expect(codeOf(result.body)).toBe("FORBIDDEN");
    expect(await tasks.get("task-1")).toEqual(before);
  });

  it("AC-42 an unknown task returns 404 NOT_FOUND", async () => {
    const { deps } = setup();

    const result = await postDecision(deps(member("owner")), "missing", {
      decision: "approve",
    });

    expect(result.status).toBe(404);
  });
});

describe("AC-43 team members comment on a task", () => {
  it.each(["owner", "admin", "collaborator"] as const)(
    "AC-43 a %s's comment is appended and saved, returned as 201",
    async (role) => {
      const { tasks, deps } = setup();
      await seedAwaitingHuman(tasks, member("owner"));
      const actor = member(role, `${role}-commenter`);

      const result = await postComment(deps(actor), "task-1", {
        versionIndex: 0,
        body: "Add a summary line",
        suggestedItem: "Starts with a one-line summary",
      });

      expect(result.status).toBe(201);
      const { task } = result.body as { task: Task };
      expect(task.comments).toEqual([
        {
          id: "new-1",
          versionIndex: 0,
          authorId: actor.userId,
          body: "Add a summary line",
          suggestedItem: "Starts with a one-line summary",
          createdAt: NOW,
        },
      ]);
      expect(await tasks.get("task-1")).toEqual(task);
    },
  );

  it("AC-43 suggestedItem defaults to null", async () => {
    const { tasks, deps } = setup();
    await seedAwaitingHuman(tasks, member("owner"));

    await postComment(deps(member("collaborator")), "task-1", {
      versionIndex: 0,
      body: "Looks good",
    });

    const stored = await tasks.get("task-1");
    expect(stored?.comments[0]?.suggestedItem).toBeNull();
  });

  it.each([
    ["versionIndex", { versionIndex: 1, body: "No such version" }],
    ["body", { versionIndex: 0, body: "  " }],
  ])(
    "AC-43 a bad %s returns 400 VALIDATION_ERROR and changes nothing",
    async (field, body) => {
      const { tasks, deps } = setup();
      const before = await seedAwaitingHuman(tasks, member("owner"));

      const result = await postComment(
        deps(member("collaborator")),
        "task-1",
        body,
      );

      expect(result.status).toBe(400);
      expect(codeOf(result.body)).toBe("VALIDATION_ERROR");
      expect(fieldOf(result.body)).toBe(field);
      expect(await tasks.get("task-1")).toEqual(before);
    },
  );

  it("AC-43 an actor from another team gets 403 FORBIDDEN and nothing changes", async () => {
    const { tasks, deps } = setup();
    const before = await seedAwaitingHuman(tasks, member("owner"));

    const result = await postComment(
      deps(member("admin", "admin-1", "team-2")),
      "task-1",
      { versionIndex: 0, body: "Hi" },
    );

    expect(result.status).toBe(403);
    expect(codeOf(result.body)).toBe("FORBIDDEN");
    expect(await tasks.get("task-1")).toEqual(before);
  });
});
