import { describe, expect, it } from "vitest";
import type { Task } from "@/domain/ports";
import { AgentError } from "@/domain/ports";
import { runRound } from "@/domain/rounds";
import { transition } from "@/domain/workflow";
import { NOW, ScriptedProvider, newTask, scriptedDeps } from "./fixtures";

function inReview(): Task {
  let workflow = newTask().workflow;
  workflow = transition(workflow, { type: "START_GENERATION" });
  workflow = transition(workflow, { type: "SUBMIT_RESULT", result: "v0" });
  return newTask({
    workflow,
    versions: [
      {
        index: 0,
        content: "v0",
        writer: "claude",
        reviewer: null,
        verdicts: null,
        createdAt: "2026-12-14T11:00:00.000Z",
      },
    ],
  });
}

describe("AC-30 a failing writer records WORKER_FAIL and can be retried", () => {
  it("AC-30 records the failure, adds no version and returns the error", async () => {
    const error = new AgentError("claude", "timeout after 60s");
    const claude = new ScriptedProvider("claude", {
      write: () => {
        throw error;
      },
    });
    const task = newTask();
    const before = structuredClone(task);

    const result = await runRound(task, scriptedDeps(claude));

    expect(result.agentError).toBe(error);
    expect(result.task.versions).toEqual([]);
    expect(result.task.workflow.state).toBe("generating");
    expect(result.task.workflow.workerFailures).toBe(1);
    expect(result.task.workflow.lastWorkerError).toBe("timeout after 60s");
    expect(result.task.workflow.history.at(-1)?.eventType).toBe("WORKER_FAIL");
    expect(result.task.updatedAt).toBe(NOW);
    expect(task).toEqual(before);
  });

  it("AC-30 a later runRound retries the write", async () => {
    let fail = true;
    const claude = new ScriptedProvider("claude", {
      write: () => {
        if (fail) {
          fail = false;
          throw new AgentError("claude", "rate limited");
        }
        return "claude v0";
      },
    });
    const deps = scriptedDeps(claude);

    const first = await runRound(newTask(), deps);
    const second = await runRound(first.task, deps);

    expect(second.agentError).toBeNull();
    expect(second.task.workflow.state).toBe("in_review");
    expect(second.task.workflow.workerFailures).toBe(1);
    expect(second.task.versions.map((v) => v.content)).toEqual(["claude v0"]);
    expect(claude.calls).toHaveLength(2);
  });

  it("AC-30 stores '<agent> failed' when the error message is blank", async () => {
    const claude = new ScriptedProvider("claude", {
      write: () => {
        throw new AgentError("claude", "  ");
      },
    });

    const { task } = await runRound(newTask(), scriptedDeps(claude));

    expect(task.workflow.lastWorkerError).toBe("claude failed");
  });

  it("AC-30 does not swallow errors that are not AgentError", async () => {
    const claude = new ScriptedProvider("claude", {
      write: () => {
        throw new TypeError("bug");
      },
    });

    await expect(runRound(newTask(), scriptedDeps(claude))).rejects.toThrow(
      TypeError,
    );
  });
});

describe("AC-30 a failing reviewer leaves the task unchanged", () => {
  it("AC-30 returns the AgentError and the same task; a retry reviews", async () => {
    let fail = true;
    const codex = new ScriptedProvider("codex", {
      review: (input) => {
        if (fail) {
          fail = false;
          throw new AgentError("codex", "502 from provider");
        }
        return input.checklist.map((item) => ({
          itemId: item.id,
          pass: true,
          reason: "ok",
        }));
      },
    });
    const deps = scriptedDeps(undefined, codex);
    const task = inReview();

    const first = await runRound(task, deps);
    expect(first.agentError?.message).toBe("502 from provider");
    expect(first.task).toEqual(task);

    const second = await runRound(first.task, deps);
    expect(second.agentError).toBeNull();
    expect(second.task.workflow.state).toBe("awaiting_human");
  });

  it.each([
    { label: "too few verdicts", verdicts: [{ itemId: "item-1" }] },
    {
      label: "items out of order",
      verdicts: [{ itemId: "item-2" }, { itemId: "item-1" }],
    },
  ])(
    "AC-30 treats a verdict list that does not match the checklist ($label) as an AgentError",
    async ({ verdicts }) => {
      const codex = new ScriptedProvider("codex", {
        review: () =>
          verdicts.map(({ itemId }) => ({ itemId, pass: true, reason: "ok" })),
      });
      const task = inReview();

      const result = await runRound(task, scriptedDeps(undefined, codex));

      expect(result.agentError).toBeInstanceOf(AgentError);
      expect(result.agentError?.agent).toBe("codex");
      expect(result.task).toEqual(task);
    },
  );
});
