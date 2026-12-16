import { describe, expect, it } from "vitest";
import { runRound } from "@/domain/rounds";
import { transition } from "@/domain/workflow";
import { NOW, newTask, scriptedDeps } from "./fixtures";

describe("AC-27 the round's writer writes one version", () => {
  it("AC-27 from pending: starts generation, claude writes version 0", async () => {
    const deps = scriptedDeps();
    const task = newTask();
    const before = structuredClone(task);

    const { task: next, agentError } = await runRound(task, deps);

    expect(agentError).toBeNull();
    expect(deps.claude.calls).toHaveLength(1);
    expect(deps.codex.calls).toHaveLength(0);
    expect(deps.claude.calls[0]).toEqual({
      kind: "write",
      input: {
        description: "Write a README",
        checklist: task.checklist,
        round: 0,
        previous: null,
      },
    });
    expect(next.versions).toEqual([
      {
        index: 0,
        content: "claude v0",
        writer: "claude",
        reviewer: null,
        verdicts: null,
        createdAt: NOW,
      },
    ]);
    expect(next.workflow.state).toBe("in_review");
    expect(next.workflow.latestResult).toBe("claude v0");
    expect(next.workflow.history.map((h) => h.eventType)).toEqual([
      "START_GENERATION",
      "SUBMIT_RESULT",
    ]);
    expect(next.updatedAt).toBe(NOW);
    expect(task).toEqual(before);
  });

  it("AC-27 from generating: writes without starting generation again", async () => {
    const deps = scriptedDeps();
    const task = newTask({
      workflow: transition(newTask().workflow, { type: "START_GENERATION" }),
    });

    const { task: next } = await runRound(task, deps);

    expect(deps.claude.calls).toHaveLength(1);
    expect(next.workflow.state).toBe("in_review");
    expect(next.workflow.history.map((h) => h.eventType)).toEqual([
      "START_GENERATION",
      "SUBMIT_RESULT",
    ]);
  });

  it("AC-27 from revising: round 1's writer gets the previous content and verdicts", async () => {
    const deps = scriptedDeps();
    const verdicts = [
      { itemId: "item-1", pass: true, reason: "ok" },
      { itemId: "item-2", pass: false, reason: "no setup section" },
    ];
    let workflow = newTask().workflow;
    workflow = transition(workflow, { type: "START_GENERATION" });
    workflow = transition(workflow, { type: "SUBMIT_RESULT", result: "v0" });
    workflow = transition(workflow, {
      type: "REVIEW_REJECT",
      feedback: "item-2: no setup section",
    });
    const task = newTask({
      workflow,
      versions: [
        {
          index: 0,
          content: "v0",
          writer: "claude",
          reviewer: "codex",
          verdicts,
          createdAt: "2026-12-14T11:00:00.000Z",
        },
      ],
    });

    const { task: next } = await runRound(task, deps);

    expect(deps.claude.calls).toHaveLength(0);
    expect(deps.codex.calls).toEqual([
      {
        kind: "write",
        input: {
          description: "Write a README",
          checklist: task.checklist,
          round: 1,
          previous: { content: "v0", verdicts },
        },
      },
    ]);
    expect(next.versions).toHaveLength(2);
    expect(next.versions[1]).toMatchObject({ index: 1, writer: "codex" });
    expect(next.workflow.state).toBe("in_review");
    expect(next.workflow.revisionRound).toBe(1);
  });
});
