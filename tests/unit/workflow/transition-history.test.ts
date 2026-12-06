import { describe, expect, it } from "vitest";
import {
  createWorkflow,
  InvalidTransitionError,
  transition,
  ValidationError,
} from "@/domain/workflow";
import type { Workflow, WorkflowEvent } from "@/domain/workflow";
import { awaitingHumanAtCap, validInput, workflowIn } from "./fixtures";

/** Applies `events` in order, starting from `workflow`. */
function replay(workflow: Workflow, events: readonly WorkflowEvent[]) {
  return events.reduce(transition, workflow);
}

describe("AC-13 record transition history", () => {
  it("AC-13 starts a new workflow with an empty history", () => {
    const workflow = createWorkflow(validInput());

    expect(workflow.history).toEqual([]);
  });

  it("AC-13 appends pending → generating on START_GENERATION", () => {
    const next = transition(workflowIn("pending"), {
      type: "START_GENERATION",
    });

    expect(next.history).toEqual([
      { from: "pending", to: "generating", eventType: "START_GENERATION" },
    ]);
  });

  it("AC-13 keeps entries oldest first after START_GENERATION and SUBMIT_RESULT", () => {
    const next = replay(workflowIn("pending"), [
      { type: "START_GENERATION" },
      { type: "SUBMIT_RESULT", result: "First draft" },
    ]);

    expect(next.history).toEqual([
      { from: "pending", to: "generating", eventType: "START_GENERATION" },
      { from: "generating", to: "in_review", eventType: "SUBMIT_RESULT" },
    ]);
  });

  it("AC-13 records every step of a capped loop that the Owner approves", () => {
    const next = replay(workflowIn("pending", { maxRevisions: 1 }), [
      { type: "START_GENERATION" },
      { type: "SUBMIT_RESULT", result: "First draft" },
      { type: "REVIEW_REJECT", feedback: "Feedback 1" },
      { type: "SUBMIT_RESULT", result: "Revision 1" },
      { type: "REVIEW_REJECT", feedback: "Feedback 2" },
      { type: "OWNER_APPROVE" },
    ]);

    expect(next.state).toBe("completed");
    expect(next.history).toEqual([
      { from: "pending", to: "generating", eventType: "START_GENERATION" },
      { from: "generating", to: "in_review", eventType: "SUBMIT_RESULT" },
      { from: "in_review", to: "revising", eventType: "REVIEW_REJECT" },
      { from: "revising", to: "in_review", eventType: "SUBMIT_RESULT" },
      { from: "in_review", to: "awaiting_human", eventType: "REVIEW_REJECT" },
      { from: "awaiting_human", to: "completed", eventType: "OWNER_APPROVE" },
    ]);
  });

  it("AC-13 records a Reviewer approval followed by an Owner rejection", () => {
    const next = replay(workflowIn("in_review"), [
      { type: "REVIEW_APPROVE" },
      { type: "OWNER_REJECT", reason: "Not what I asked for" },
    ]);

    expect(next.history.slice(-2)).toEqual([
      { from: "in_review", to: "awaiting_human", eventType: "REVIEW_APPROVE" },
      { from: "awaiting_human", to: "rejected", eventType: "OWNER_REJECT" },
    ]);
  });

  it("AC-13 appends exactly one entry per successful transition", () => {
    const capped = awaitingHumanAtCap(2);
    // start + submit + 2 × (reject + revise) + capped reject
    expect(capped.history).toHaveLength(7);

    const next = transition(capped, { type: "OWNER_APPROVE" });

    expect(next.history).toHaveLength(8);
    expect(next.history.slice(0, 7)).toEqual(capped.history);
  });

  it("AC-13 entries hold only from, to and eventType (no timestamps)", () => {
    const next = transition(workflowIn("pending"), {
      type: "START_GENERATION",
    });

    expect(Object.keys(next.history[0]).sort()).toEqual([
      "eventType",
      "from",
      "to",
    ]);
  });

  it("AC-13 leaves history unchanged when the transition is not allowed", () => {
    const workflow = workflowIn("in_review");
    const before = structuredClone(workflow.history);

    expect(() => transition(workflow, { type: "OWNER_APPROVE" })).toThrow(
      InvalidTransitionError,
    );

    expect(workflow.history).toEqual(before);
    expect(workflow.history).toHaveLength(2);
  });

  it("AC-13 leaves history unchanged when the payload fails validation", () => {
    const workflow = workflowIn("in_review");
    const before = structuredClone(workflow.history);

    expect(() =>
      transition(workflow, { type: "REVIEW_REJECT", feedback: "   " }),
    ).toThrow(ValidationError);

    expect(workflow.history).toEqual(before);
  });

  it("AC-13 does not mutate the input workflow's history", () => {
    const workflow = workflowIn("generating");
    const before = structuredClone(workflow.history);

    const next = transition(workflow, {
      type: "SUBMIT_RESULT",
      result: "First draft",
    });

    expect(workflow.history).toEqual(before);
    expect(next.history).not.toBe(workflow.history);
  });

  it("AC-13 freezes the history array and its entries", () => {
    const created = createWorkflow(validInput());
    const next = transition(created, { type: "START_GENERATION" });

    expect(Object.isFrozen(created.history)).toBe(true);
    expect(Object.isFrozen(next.history)).toBe(true);
    expect(Object.isFrozen(next.history[0])).toBe(true);
  });
});
