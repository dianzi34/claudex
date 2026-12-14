import { describe, expect, it } from "vitest";
import { authorize } from "@/domain/auth";
import type { Action } from "@/domain/auth";
import { actor, OTHER_TEAM, ROLES, TEAM } from "./fixtures";

describe("AC-15 any team member can read and comment", () => {
  const actions: readonly Action[] = [
    "task:list",
    "task:view",
    "task:comment",
    "template:list",
  ];

  it.each(
    ROLES.flatMap((role) => actions.map((action) => [role, action] as const)),
  )("AC-15 allows %s to %s", (role, action) => {
    expect(authorize(actor(role), action, { teamId: TEAM })).toBe(true);
  });

  it("AC-15 does not change the actor or the target", () => {
    const a = Object.freeze(actor("collaborator"));
    const target = Object.freeze({ teamId: TEAM, ownerId: "owner-1" });
    const before = structuredClone({ a, target });
    authorize(a, "task:view", target);
    expect({ a, target }).toEqual(before);
  });
});

describe("AC-16 owners and admins create tasks", () => {
  it.each(["owner", "admin"] as const)("AC-16 allows %s", (role) => {
    expect(authorize(actor(role), "task:create", { teamId: TEAM })).toBe(true);
  });

  it("AC-16 refuses collaborator", () => {
    expect(
      authorize(actor("collaborator"), "task:create", { teamId: TEAM }),
    ).toBe(false);
  });
});

describe("AC-17 only the task owner runs rounds and decides", () => {
  const actions = ["task:run_round", "task:decide"] as const;

  it.each(ROLES.flatMap((role) => actions.map((a) => [role, a] as const)))(
    "AC-17 allows the task owner (role %s) to %s",
    (role, action) => {
      const a = actor(role);
      expect(authorize(a, action, { teamId: TEAM, ownerId: a.userId })).toBe(
        true,
      );
    },
  );

  it.each(ROLES.flatMap((role) => actions.map((a) => [role, a] as const)))(
    "AC-17 refuses a non-owner (role %s) to %s",
    (role, action) => {
      expect(
        authorize(actor(role), action, { teamId: TEAM, ownerId: "someone" }),
      ).toBe(false);
    },
  );

  it.each(actions)(
    "AC-17 refuses %s when the target has no owner",
    (action) => {
      expect(authorize(actor("owner"), action, { teamId: TEAM })).toBe(false);
    },
  );
});

describe("AC-18 only admins manage members and templates", () => {
  const actions: readonly Action[] = [
    "member:list",
    "member:add",
    "member:change_role",
    "template:save",
    "template:delete",
  ];

  it.each(actions)("AC-18 allows admin to %s", (action) => {
    expect(authorize(actor("admin"), action, { teamId: TEAM })).toBe(true);
  });

  it.each(
    (["owner", "collaborator"] as const).flatMap((role) =>
      actions.map((action) => [role, action] as const),
    ),
  )("AC-18 refuses %s to %s", (role, action) => {
    expect(authorize(actor(role), action, { teamId: TEAM })).toBe(false);
  });
});

describe("AC-19 actors from another team are refused", () => {
  const all: readonly Action[] = [
    "task:list",
    "task:view",
    "task:comment",
    "template:list",
    "task:create",
    "task:run_round",
    "task:decide",
    "member:list",
    "member:add",
    "member:change_role",
    "template:save",
    "template:delete",
  ];

  it.each(
    ROLES.flatMap((role) => all.map((action) => [role, action] as const)),
  )("AC-19 refuses %s of another team to %s", (role, action) => {
    const a = actor(role, { teamId: OTHER_TEAM });
    expect(authorize(a, action, { teamId: TEAM, ownerId: a.userId })).toBe(
      false,
    );
  });
});
