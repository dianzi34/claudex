import { describe, expect, it } from "vitest";
import {
  addMemberRequest,
  changeRoleRequest,
  createCommentRequest,
  createTaskRequest,
  ERROR_STATUS,
  errorBody,
  ownerDecisionRequest,
  saveTemplateRequest,
} from "@/contracts";

const validTask = {
  title: "README",
  description: "Write a README for ClaudeX",
  checklist: ["Under 300 words"],
  roleMode: { kind: "alternate", first: "claude" },
};

describe("createTaskRequest", () => {
  it("accepts a valid task and defaults maxRevisions to 3", () => {
    expect(createTaskRequest.parse(validTask).maxRevisions).toBe(3);
  });

  it("trims text fields", () => {
    expect(
      createTaskRequest.parse({ ...validTask, title: "  README  " }).title,
    ).toBe("README");
  });

  it.each([
    ["an empty checklist", { checklist: [] }],
    ["a blank checklist item", { checklist: ["  "] }],
    ["a blank description", { description: " " }],
    ["maxRevisions 0", { maxRevisions: 0 }],
    ["fractional maxRevisions", { maxRevisions: 1.5 }],
    ["an unknown agent", { roleMode: { kind: "alternate", first: "gemini" } }],
  ])("rejects %s", (_label, patch) => {
    expect(
      createTaskRequest.safeParse({ ...validTask, ...patch }).success,
    ).toBe(false);
  });

  it("rejects fixed mode with the same writer and reviewer, on the reviewer field", () => {
    const result = createTaskRequest.safeParse({
      ...validTask,
      roleMode: { kind: "fixed", writer: "codex", reviewer: "codex" },
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["roleMode", "reviewer"]);
  });

  it("accepts fixed mode with different agents", () => {
    const roleMode = { kind: "fixed", writer: "codex", reviewer: "claude" };
    expect(
      createTaskRequest.parse({ ...validTask, roleMode }).roleMode,
    ).toEqual(roleMode);
  });
});

describe("other request schemas", () => {
  it("ownerDecisionRequest needs a non-blank reason only to reject", () => {
    expect(
      ownerDecisionRequest.safeParse({ decision: "approve" }).success,
    ).toBe(true);
    expect(
      ownerDecisionRequest.safeParse({ decision: "reject", reason: "  " })
        .success,
    ).toBe(false);
    expect(
      ownerDecisionRequest.safeParse({ decision: "reject", reason: "Too long" })
        .success,
    ).toBe(true);
  });

  it("createCommentRequest defaults suggestedItem to null", () => {
    expect(
      createCommentRequest.parse({ versionIndex: 0, body: "Nice" })
        .suggestedItem,
    ).toBeNull();
    expect(
      createCommentRequest.safeParse({ versionIndex: -1, body: "x" }).success,
    ).toBe(false);
  });

  it("addMemberRequest cannot invite an admin; changeRoleRequest can set any role", () => {
    expect(
      addMemberRequest.safeParse({ userId: "u", name: "Bo", role: "admin" })
        .success,
    ).toBe(false);
    expect(
      addMemberRequest.safeParse({ userId: "u", name: "Bo", role: "owner" })
        .success,
    ).toBe(true);
    expect(changeRoleRequest.safeParse({ role: "admin" }).success).toBe(true);
  });

  it("saveTemplateRequest needs a name and at least one item", () => {
    expect(
      saveTemplateRequest.safeParse({ name: "PR", items: [] }).success,
    ).toBe(false);
    expect(
      saveTemplateRequest.safeParse({ name: "PR", items: ["Links issue"] })
        .success,
    ).toBe(true);
  });
});

describe("errors", () => {
  it("maps each error code to its HTTP status", () => {
    expect(ERROR_STATUS).toEqual({
      UNAUTHENTICATED: 401,
      FORBIDDEN: 403,
      NOT_FOUND: 404,
      VALIDATION_ERROR: 400,
      INVALID_TRANSITION: 409,
      AGENT_FAILED: 502,
    });
  });

  it("builds the error body, with field only when given", () => {
    expect(errorBody("NOT_FOUND", "No task")).toEqual({
      error: { code: "NOT_FOUND", message: "No task" },
    });
    expect(errorBody("VALIDATION_ERROR", "Blank", "reason")).toEqual({
      error: { code: "VALIDATION_ERROR", message: "Blank", field: "reason" },
    });
  });
});
