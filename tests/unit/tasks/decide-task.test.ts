import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/domain/auth";
import { decideTask } from "@/domain/tasks";
import { InvalidTransitionError, ValidationError } from "@/domain/workflow";
import { actor, awaitingOwnerTask } from "./fixtures";

const LATER = { now: () => "2026-12-15T10:00:00.000Z" };

describe("AC-36 the task owner approves or rejects", () => {
  it("AC-36 approve moves the task to completed", () => {
    const task = awaitingOwnerTask();
    const decided = decideTask(
      task,
      actor("owner"),
      { decision: "approve" },
      LATER,
    );
    expect(decided.workflow.state).toBe("completed");
    expect(decided.updatedAt).toBe("2026-12-15T10:00:00.000Z");
  });

  it("AC-36 reject moves the task to rejected with the reason", () => {
    const decided = decideTask(
      awaitingOwnerTask(),
      actor("owner"),
      { decision: "reject", reason: "Too long" },
      LATER,
    );
    expect(decided.workflow.state).toBe("rejected");
    expect(decided.workflow.rejectionReason).toBe("Too long");
  });

  it("AC-36 leaves the input task unchanged", () => {
    const task = awaitingOwnerTask();
    const before = structuredClone(task);
    decideTask(task, actor("owner"), { decision: "approve" }, LATER);
    expect(task).toEqual(before);
  });

  it.each([
    ["a collaborator", actor("collaborator")],
    ["an admin", actor("admin")],
    ["another owner", { ...actor("owner"), userId: "owner-2" }],
    ["the owner from another team", { ...actor("owner"), teamId: "team-2" }],
  ])("AC-36 refuses %s", (_label, who) => {
    expect(() =>
      decideTask(awaitingOwnerTask(), who, { decision: "approve" }, LATER),
    ).toThrow(ForbiddenError);
    expect(() =>
      decideTask(awaitingOwnerTask(), who, { decision: "approve" }, LATER),
    ).toThrow(expect.objectContaining({ action: "task:decide" }));
  });

  it("AC-36 a blank reason fails as in AC-10", () => {
    expect(() =>
      decideTask(
        awaitingOwnerTask(),
        actor("owner"),
        { decision: "reject", reason: "  " },
        LATER,
      ),
    ).toThrow(ValidationError);
  });

  it("AC-36 a task that is not awaiting the owner fails as in AC-11", () => {
    const task = awaitingOwnerTask();
    const pending = {
      ...task,
      workflow: { ...task.workflow, state: "pending" as const },
    };
    expect(() =>
      decideTask(pending, actor("owner"), { decision: "approve" }, LATER),
    ).toThrow(InvalidTransitionError);
  });
});
