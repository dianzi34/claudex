import { describe, expect, it } from "vitest";
import type { AgentId, Task } from "@/domain/ports";
import { runRound } from "@/domain/rounds";
import { ValidationError, transition } from "@/domain/workflow";
import { NOW, ScriptedProvider, newTask, scriptedDeps } from "./fixtures";

function inReview(writer: AgentId = "claude"): Task {
  let workflow = newTask().workflow;
  workflow = transition(workflow, { type: "START_GENERATION" });
  workflow = transition(workflow, { type: "SUBMIT_RESULT", result: "v0" });
  return newTask({
    workflow,
    versions: [
      {
        index: 0,
        content: "v0",
        writer,
        reviewer: null,
        verdicts: null,
        createdAt: "2026-12-14T11:00:00.000Z",
      },
    ],
  });
}

describe("AC-28 the round's reviewer reviews the latest version", () => {
  it("AC-28 all items pass: codex reviews once and the task awaits the Owner", async () => {
    const deps = scriptedDeps();
    const task = inReview();
    const before = structuredClone(task);

    const { task: next, agentError } = await runRound(task, deps);

    expect(agentError).toBeNull();
    expect(deps.claude.calls).toHaveLength(0);
    expect(deps.codex.calls).toEqual([
      {
        kind: "review",
        input: {
          description: "Write a README",
          checklist: task.checklist,
          round: 0,
          content: "v0",
        },
      },
    ]);
    expect(next.versions[0]).toMatchObject({
      reviewer: "codex",
      verdicts: [
        { itemId: "item-1", pass: true, reason: "ok" },
        { itemId: "item-2", pass: true, reason: "ok" },
      ],
    });
    expect(next.workflow.state).toBe("awaiting_human");
    expect(next.workflow.history.at(-1)?.eventType).toBe("REVIEW_APPROVE");
    expect(next.updatedAt).toBe(NOW);
    expect(task).toEqual(before);
  });

  it("AC-28 a failed item: rejects with feedback naming each failed item", async () => {
    const codex = new ScriptedProvider("codex", {
      review: () => [
        { itemId: "item-1", pass: false, reason: "412 words" },
        { itemId: "item-2", pass: false, reason: "no setup section" },
      ],
    });
    const deps = scriptedDeps(undefined, codex);

    const { task: next } = await runRound(inReview(), deps);

    expect(next.workflow.state).toBe("revising");
    expect(next.workflow.revisionRound).toBe(1);
    expect(next.workflow.reviewFeedback).toEqual([
      "item-1: 412 words\nitem-2: no setup section",
    ]);
    expect(next.versions[0]?.verdicts).toHaveLength(2);
  });

  it("AC-28 never lets the writer review its own version", async () => {
    // Round 0 in alternate/claude mode makes codex the reviewer; here codex
    // also wrote the version, so the review must be refused.
    const deps = scriptedDeps();
    const task = inReview("codex");
    const before = structuredClone(task);

    await expect(runRound(task, deps)).rejects.toThrow(ValidationError);
    expect(deps.claude.calls).toHaveLength(0);
    expect(deps.codex.calls).toHaveLength(0);
    expect(task).toEqual(before);
  });
});
