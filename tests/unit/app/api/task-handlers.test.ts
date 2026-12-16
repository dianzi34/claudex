import { describe, expect, it } from "vitest";
import {
  getTask,
  listTasks,
  postComment,
  postDecision,
  postTask,
} from "@/app/api/_lib/task-handlers";
import {
  codeOf,
  member,
  seedAwaitingHuman,
  seedTask,
  setup,
  validBody,
  type Deps,
} from "./fixtures";

describe("AC-36 signed-out requests get 401", () => {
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
    "AC-36 %s returns 401 UNAUTHENTICATED and changes nothing",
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

describe("AC-37 list and get only the actor's team's tasks", () => {
  it("AC-37 listTasks returns 200 with only the actor's team's tasks", async () => {
    const { tasks, deps } = setup();
    const mine = await seedTask(tasks, member("owner"), "task-1");
    await seedTask(tasks, member("owner", "other-owner", "team-2"), "task-2");

    const result = await listTasks(deps(member("collaborator")));

    expect(result.status).toBe(200);
    expect(result.body).toEqual({ tasks: [mine] });
  });

  it("AC-37 getTask returns 200 with a task of the actor's team", async () => {
    const { tasks, deps } = setup();
    const task = await seedTask(tasks, member("owner"));

    const result = await getTask(deps(member("collaborator")), "task-1");

    expect(result).toEqual({ status: 200, body: { task } });
  });

  it("AC-37 getTask returns 403 FORBIDDEN for another team's task, without the task", async () => {
    const { tasks, deps } = setup();
    await seedTask(tasks, member("owner", "other-owner", "team-2"));

    const result = await getTask(deps(member("admin")), "task-1");

    expect(result.status).toBe(403);
    expect(codeOf(result.body)).toBe("FORBIDDEN");
    expect(result.body).not.toHaveProperty("task");
  });

  it("AC-37 getTask returns 404 NOT_FOUND for an unknown id", async () => {
    const { deps } = setup();

    const result = await getTask(deps(member("owner")), "missing");

    expect(result.status).toBe(404);
    expect(codeOf(result.body)).toBe("NOT_FOUND");
  });
});
