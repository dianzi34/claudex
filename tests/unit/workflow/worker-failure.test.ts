import { describe, expect, it } from "vitest";
import {
  createWorkflow,
  InvalidTransitionError,
  transition,
  ValidationError,
} from "@/domain/workflow";
import type { WorkflowState } from "@/domain/workflow";
import { validInput, workflowIn } from "./fixtures";

/** Calls `fn` and returns what it threw; fails the test if it didn't throw. */
function thrownBy(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  expect.fail("expected the call to throw");
}

const RETRY_STATES = ["generating", "revising"] as const;

describe("AC-14 Worker failure and retry", () => {
  it("AC-14 a newly created workflow has no Worker failures", () => {
    const workflow = createWorkflow(validInput());

    expect(workflow.workerFailures).toBe(0);
    expect(workflow.lastWorkerError).toBeNull();
  });

  it.each(RETRY_STATES)(
    "AC-14 %s + WORKER_FAIL stays in the same state, counts the failure and stores the message",
    (state) => {
      const workflow = workflowIn(state);

      const next = transition(workflow, {
        type: "WORKER_FAIL",
        error: "Provider timed out",
      });

      expect(next).toEqual({
        ...workflow,
        state,
        workerFailures: 1,
        lastWorkerError: "Provider timed out",
        history: [
          ...workflow.history,
          { from: state, to: state, eventType: "WORKER_FAIL" },
        ],
      });
    },
  );

  it("AC-14 counts every failure and keeps only the latest message", () => {
    const once = transition(workflowIn("generating"), {
      type: "WORKER_FAIL",
      error: "Provider timed out",
    });

    const twice = transition(once, {
      type: "WORKER_FAIL",
      error: "Rate limited",
    });

    expect(twice.state).toBe("generating");
    expect(twice.workerFailures).toBe(2);
    expect(twice.lastWorkerError).toBe("Rate limited");
  });

  it("AC-14 stores the message exactly as given, without trimming", () => {
    const next = transition(workflowIn("generating"), {
      type: "WORKER_FAIL",
      error: "  502 Bad Gateway \n",
    });

    expect(next.lastWorkerError).toBe("  502 Bad Gateway \n");
  });

  it.each(RETRY_STATES)(
    "AC-14 after a failure in %s, a later SUBMIT_RESULT moves to in_review as before",
    (state) => {
      const failed = transition(workflowIn(state), {
        type: "WORKER_FAIL",
        error: "Provider timed out",
      });

      const next = transition(failed, {
        type: "SUBMIT_RESULT",
        result: "Retried result",
      });

      expect(next.state).toBe("in_review");
      expect(next.latestResult).toBe("Retried result");
      expect(next.revisionRound).toBe(failed.revisionRound);
      expect(next.workerFailures).toBe(1);
      expect(next.lastWorkerError).toBe("Provider timed out");
    },
  );

  it("AC-14 returns a new frozen workflow and leaves the input untouched", () => {
    const workflow = workflowIn("generating");
    const before = structuredClone(workflow);

    const next = transition(workflow, {
      type: "WORKER_FAIL",
      error: "Provider timed out",
    });

    expect(next).not.toBe(workflow);
    expect(Object.isFrozen(next)).toBe(true);
    expect(workflow).toEqual(before);
  });

  it.each(["", "   ", "\n\t"])(
    "AC-14 WORKER_FAIL with blank error %j throws ValidationError and leaves the workflow unchanged",
    (error) => {
      const workflow = workflowIn("generating");
      const before = structuredClone(workflow);

      const thrown = thrownBy(() =>
        transition(workflow, { type: "WORKER_FAIL", error }),
      );

      expect(thrown).toBeInstanceOf(ValidationError);
      expect(thrown).toMatchObject({ field: "error" });
      expect(workflow).toEqual(before);
    },
  );

  const OTHER_STATES: readonly WorkflowState[] = [
    "pending",
    "in_review",
    "awaiting_human",
    "completed",
    "rejected",
  ];

  it.each(OTHER_STATES)(
    "AC-14 %s + WORKER_FAIL throws InvalidTransitionError and leaves the workflow unchanged",
    (state) => {
      const workflow = workflowIn(state);
      const before = structuredClone(workflow);

      const thrown = thrownBy(() =>
        transition(workflow, { type: "WORKER_FAIL", error: "Boom" }),
      );

      expect(thrown).toBeInstanceOf(InvalidTransitionError);
      expect(thrown).toMatchObject({ state, eventType: "WORKER_FAIL" });
      expect(workflow).toEqual(before);
    },
  );

  it("AC-14 checks the state before the payload: pending + blank WORKER_FAIL is an InvalidTransitionError", () => {
    const thrown = thrownBy(() =>
      transition(workflowIn("pending"), { type: "WORKER_FAIL", error: "" }),
    );

    expect(thrown).toBeInstanceOf(InvalidTransitionError);
    expect(thrown).not.toBeInstanceOf(ValidationError);
  });
});
