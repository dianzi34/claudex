import { describe, expect, it } from "vitest";
import type { Task } from "@/domain/ports";
import { runRound } from "@/domain/rounds";
import { InvalidTransitionError, transition } from "@/domain/workflow";
import { ScriptedProvider, newTask, scriptedDeps } from "./fixtures";

const alwaysReject = (agent: "claude" | "codex") =>
  new ScriptedProvider(agent, {
    review: (input) =>
      input.checklist.map((item) => ({
        itemId: item.id,
        pass: false,
        reason: "not yet",
      })),
  });

describe("AC-31 the round limit holds and agents never decide for the Owner", () => {
  it.each([1, 2, 3])(
    "AC-31 with maxRevisions %i a rejecting reviewer stops at the cap",
    async (max) => {
      const deps = scriptedDeps(alwaysReject("claude"), alwaysReject("codex"));
      let task = newTask({}, max);
      let steps = 0;
      while (task.workflow.state !== "awaiting_human" && steps < 100) {
        ({ task } = await runRound(task, deps));
        steps += 1;
      }

      expect(task.workflow.state).toBe("awaiting_human");
      expect(task.workflow.reachedCap).toBe(true);
      expect(task.workflow.revisionRound).toBe(max);
      expect(task.versions).toHaveLength(max + 1);
      expect(steps).toBe(2 * (max + 1));
    },
  );

  function decided(state: "awaiting_human" | "completed" | "rejected"): Task {
    let workflow = newTask().workflow;
    workflow = transition(workflow, { type: "START_GENERATION" });
    workflow = transition(workflow, { type: "SUBMIT_RESULT", result: "v0" });
    workflow = transition(workflow, { type: "REVIEW_APPROVE" });
    if (state === "completed") {
      workflow = transition(workflow, { type: "OWNER_APPROVE" });
    }
    if (state === "rejected") {
      workflow = transition(workflow, { type: "OWNER_REJECT", reason: "no" });
    }
    return newTask({ workflow });
  }

  it.each(["awaiting_human", "completed", "rejected"] as const)(
    "AC-31 in %s it throws InvalidTransitionError and calls no agent",
    async (state) => {
      const deps = scriptedDeps();
      const task = decided(state);
      const before = structuredClone(task);

      await expect(runRound(task, deps)).rejects.toThrow(
        InvalidTransitionError,
      );
      expect(deps.claude.calls).toHaveLength(0);
      expect(deps.codex.calls).toHaveLength(0);
      expect(task).toEqual(before);
    },
  );
});
