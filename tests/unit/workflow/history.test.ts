import { describe, expect, it } from "vitest";
import {
  createWorkflow,
  InvalidTransitionError,
  transition,
  ValidationError,
} from "@/domain/workflow";
import { validInput, workflowIn } from "./fixtures";

describe("AC-13 transition history", () => {
  it("AC-13 a newly created workflow has an empty history", () => {
    const workflow = createWorkflow(validInput());

    expect(workflow.history).toEqual([]);
    expect(Object.isFrozen(workflow.history)).toBe(true);
  });

  it("AC-13 appends one { from, to, eventType } entry per transition, oldest first", () => {
    const generating = transition(createWorkflow(validInput()), {
      type: "START_GENERATION",
    });
    const inReview = transition(generating, {
      type: "SUBMIT_RESULT",
      result: "First draft",
    });

    expect(generating.history).toEqual([
      { from: "pending", to: "generating", eventType: "START_GENERATION" },
    ]);
    expect(inReview.history).toEqual([
      { from: "pending", to: "generating", eventType: "START_GENERATION" },
      { from: "generating", to: "in_review", eventType: "SUBMIT_RESULT" },
    ]);
  });

  it("AC-13 records the actual target state when the same event can branch", () => {
    // REVIEW_REJECT goes to revising below the cap, awaiting_human at the cap.
    const revising = transition(workflowIn("in_review", { maxRevisions: 1 }), {
      type: "REVIEW_REJECT",
      feedback: "Try again",
    });
    const revised = transition(revising, {
      type: "SUBMIT_RESULT",
      result: "Revision 1",
    });
    const capped = transition(revised, {
      type: "REVIEW_REJECT",
      feedback: "Still wrong",
    });

    expect(capped.history.slice(2)).toEqual([
      { from: "in_review", to: "revising", eventType: "REVIEW_REJECT" },
      { from: "revising", to: "in_review", eventType: "SUBMIT_RESULT" },
      { from: "in_review", to: "awaiting_human", eventType: "REVIEW_REJECT" },
    ]);
  });

  it("AC-13 records owner decisions through to a terminal state", () => {
    expect(workflowIn("completed").history).toEqual([
      { from: "pending", to: "generating", eventType: "START_GENERATION" },
      { from: "generating", to: "in_review", eventType: "SUBMIT_RESULT" },
      { from: "in_review", to: "awaiting_human", eventType: "REVIEW_APPROVE" },
      { from: "awaiting_human", to: "completed", eventType: "OWNER_APPROVE" },
    ]);
    expect(workflowIn("rejected").history.at(-1)).toEqual({
      from: "awaiting_human",
      to: "rejected",
      eventType: "OWNER_REJECT",
    });
  });

  it("AC-13 entries carry only from, to and eventType (no timestamps)", () => {
    const workflow = workflowIn("in_review");

    for (const entry of workflow.history) {
      expect(Object.keys(entry).sort()).toEqual(["eventType", "from", "to"]);
    }
  });

  it("AC-13 does not change history on an invalid transition", () => {
    const workflow = workflowIn("generating");
    const before = structuredClone(workflow.history);
    expect(before).toHaveLength(1);

    expect(() => transition(workflow, { type: "OWNER_APPROVE" })).toThrow(
      InvalidTransitionError,
    );
    expect(workflow.history).toEqual(before);
  });

  it("AC-13 does not change history on a validation failure", () => {
    const workflow = workflowIn("in_review");
    const before = structuredClone(workflow.history);
    expect(before).toHaveLength(2);

    expect(() =>
      transition(workflow, { type: "REVIEW_REJECT", feedback: "   " }),
    ).toThrow(ValidationError);
    expect(workflow.history).toEqual(before);
  });

  it("AC-13 returns a new frozen history and leaves the input history untouched", () => {
    const workflow = workflowIn("pending");
    const next = transition(workflow, { type: "START_GENERATION" });

    expect(workflow.history).toEqual([]);
    expect(next.history).not.toBe(workflow.history);
    expect(Object.isFrozen(next.history)).toBe(true);
    for (const entry of next.history) {
      expect(Object.isFrozen(entry)).toBe(true);
    }
  });
});
