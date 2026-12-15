import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/domain/auth";
import type { Actor, Member } from "@/domain/ports";
import { inviteMember } from "@/domain/team";
import { ValidationError } from "@/domain/workflow";

const admin: Actor = { userId: "ada", teamId: "team-1", role: "admin" };

describe("AC-38 admins invite members", () => {
  it("AC-38 returns the member in the admin's team with a lower-case login", () => {
    const member = inviteMember(
      admin,
      { userId: "  OctoCat ", name: "Octo Cat", role: "owner" },
      null,
    );
    expect(member).toEqual({
      userId: "octocat",
      teamId: "team-1",
      name: "Octo Cat",
      role: "owner",
    });
  });

  it("AC-38 refuses a user who is already a member", () => {
    const existing: Member = {
      userId: "octocat",
      teamId: "team-1",
      name: "Octo Cat",
      role: "collaborator",
    };
    const invite = () =>
      inviteMember(
        admin,
        { userId: "octocat", name: "Octo", role: "owner" },
        existing,
      );
    expect(invite).toThrow(ValidationError);
    expect(invite).toThrow(expect.objectContaining({ field: "userId" }));
  });

  it.each(["owner", "collaborator"] as const)("AC-38 refuses a %s", (role) => {
    expect(() =>
      inviteMember(
        { ...admin, role },
        { userId: "x", name: "X", role: "collaborator" },
        null,
      ),
    ).toThrow(ForbiddenError);
  });
});
