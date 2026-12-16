import { describe, expect, it } from "vitest";
import type { Task } from "@/domain/ports";
import { runRound } from "@/domain/rounds";
import { DemoAgentProvider } from "@/infra/fakes/demo-agent-provider";
import { NOW, newTask } from "./fixtures";

async function runDemo(times: number): Promise<Task> {
  const deps = {
    agents: {
      claude: new DemoAgentProvider("claude"),
      codex: new DemoAgentProvider("codex"),
    },
    now: () => NOW,
  };
  let task = newTask();
  for (let i = 0; i < times; i += 1) {
    ({ task } = await runRound(task, deps));
  }
  return task;
}

describe("AC-29 demo mode reaches the Owner deterministically", () => {
  it("AC-29 four steps: claude writes, codex rejects, codex revises, claude approves", async () => {
    const task = await runDemo(4);

    expect(task.workflow.state).toBe("awaiting_human");
    expect(task.workflow.revisionRound).toBe(1);
    expect(task.workflow.reachedCap).toBe(false);
    expect(
      task.versions.map(({ index, writer, reviewer }) => ({
        index,
        writer,
        reviewer,
      })),
    ).toEqual([
      { index: 0, writer: "claude", reviewer: "codex" },
      { index: 1, writer: "codex", reviewer: "claude" },
    ]);
    expect(task.versions[0]?.verdicts?.map((v) => v.pass)).toEqual([
      true,
      false,
    ]);
    expect(task.versions[1]?.verdicts?.every((v) => v.pass)).toBe(true);
    expect(task.workflow.history.map((h) => h.to)).toEqual([
      "generating",
      "in_review",
      "revising",
      "in_review",
      "awaiting_human",
    ]);
  });

  it("AC-29 gives the same result on every run", async () => {
    expect(await runDemo(4)).toEqual(await runDemo(4));
  });
});
