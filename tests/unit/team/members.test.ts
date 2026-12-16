import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/domain/auth";
import type { Actor, Member } from "@/domain/ports";
import { changeMemberRole, inviteMember } from "@/domain/team";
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

describe("AC-39 admins change a member's role", () => {
  const member: Member = {
    userId: "octocat",
    teamId: "team-1",
    name: "Octo Cat",
    role: "collaborator",
  };

  it("AC-39 returns the member with the new role", () => {
    expect(changeMemberRole(admin, member, "owner")).toEqual({
      ...member,
      role: "owner",
    });
    expect(member.role).toBe("collaborator");
  });

  it("AC-39 an admin cannot change their own role", () => {
    const self: Member = {
      userId: "ada",
      teamId: "team-1",
      name: "Ada",
      role: "admin",
    };
    const change = () => changeMemberRole(admin, self, "owner");
    expect(change).toThrow(ValidationError);
    expect(change).toThrow(expect.objectContaining({ field: "role" }));
  });

  it.each([
    ["an owner", { ...admin, role: "owner" as const }],
    ["an admin of another team", { ...admin, teamId: "team-2" }],
  ])("AC-39 refuses %s", (_label, who) => {
    expect(() => changeMemberRole(who, member, "owner")).toThrow(
      ForbiddenError,
    );
  });
});
