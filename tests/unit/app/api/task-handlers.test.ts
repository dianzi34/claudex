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
