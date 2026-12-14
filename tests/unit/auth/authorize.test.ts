import { describe, expect, it } from "vitest";
import { authorize } from "@/domain/auth";
import type { Action } from "@/domain/auth";
import { actor, ROLES, TEAM } from "./fixtures";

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
