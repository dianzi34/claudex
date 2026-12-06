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

const OTHER_STATES: readonly WorkflowState[] = [
  "pending",
  "in_review",
  "awaiting_human",
  "completed",
  "rejected",
];

describe("AC-14 Worker failure and retry", () => {
  it("AC-14 starts a new workflow with no Worker failures", () => {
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
        workerFailures: 1,
        lastWorkerError: "Provider timed out",
        history: [
          ...workflow.history,
          { from: state, to: state, eventType: "WORKER_FAIL" },
        ],
      });
    },
  );

  it("AC-14 counts repeated failures and keeps only the latest message", () => {
    const first = transition(workflowIn("generating"), {
      type: "WORKER_FAIL",
      error: "Rate limited",
    });

    const second = transition(first, {
      type: "WORKER_FAIL",
      error: "  Provider timed out  ",
    });

    expect(second.state).toBe("generating");
    expect(second.workerFailures).toBe(2);
    expect(second.lastWorkerError).toBe("  Provider timed out  ");
  });

  it("AC-14 lets the Worker retry: SUBMIT_RESULT after a failure in generating moves to in_review", () => {
    const failed = transition(workflowIn("generating"), {
      type: "WORKER_FAIL",
      error: "Provider timed out",
    });

    const next = transition(failed, {
      type: "SUBMIT_RESULT",
      result: "First draft",
    });

    expect(next).toEqual({
      ...failed,
      state: "in_review",
      latestResult: "First draft",
      history: [
        ...failed.history,
        { from: "generating", to: "in_review", eventType: "SUBMIT_RESULT" },
      ],
    });
  });

  it("AC-14 lets the Worker retry: SUBMIT_RESULT after a failure in revising moves to in_review", () => {
    const failed = transition(workflowIn("revising"), {
      type: "WORKER_FAIL",
      error: "Provider timed out",
    });

    const next = transition(failed, {
      type: "SUBMIT_RESULT",
      result: "Revision 1",
    });

    expect(next.state).toBe("in_review");
    expect(next.latestResult).toBe("Revision 1");
    expect(next.revisionRound).toBe(failed.revisionRound);
    expect(next.workerFailures).toBe(1);
  });

  it.each(
    RETRY_STATES.flatMap((state) =>
      ["", "   ", "\n\t"].map((error) => [state, error] as const),
    ),
  )(
    "AC-14 %s + WORKER_FAIL with blank error %j throws ValidationError and leaves the workflow unchanged",
    (state, error) => {
      const workflow = workflowIn(state);
      const before = structuredClone(workflow);

      const thrown = thrownBy(() =>
        transition(workflow, { type: "WORKER_FAIL", error }),
      );

      expect(thrown).toBeInstanceOf(ValidationError);
      expect(thrown).toMatchObject({ field: "error" });
      expect(workflow).toEqual(before);
    },
  );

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

  it("AC-14 returns a new frozen workflow and does not mutate the input", () => {
    const workflow = workflowIn("generating");
    const before = structuredClone(workflow);

    const next = transition(workflow, {
      type: "WORKER_FAIL",
      error: "Provider timed out",
    });

    expect(next).not.toBe(workflow);
    expect(workflow).toEqual(before);
    expect(Object.isFrozen(next)).toBe(true);
  });
});
