import { authorize, ForbiddenError } from "@/domain/auth";
import type { Actor, Member } from "@/domain/ports";
import { ValidationError } from "@/domain/workflow";

/** Same shape as `addMemberRequest`. */
export interface Invite {
  readonly userId: string; // GitHub login
  readonly name: string;
  readonly role: "owner" | "collaborator";
}

/** A new member of the admin's team (PRD AC-38); the caller saves it. */
export function inviteMember(
  actor: Actor,
  invite: Invite,
  existing: Member | null,
): Member {
  if (!authorize(actor, "member:add", { teamId: actor.teamId })) {
    throw new ForbiddenError("member:add");
  }
  if (existing) {
    throw new ValidationError("userId", "This user is already a member");
  }
  return Object.freeze({
    userId: invite.userId.trim().toLowerCase(),
    teamId: actor.teamId,
    name: invite.name,
    role: invite.role,
  });
}

/** The member with a new role (PRD AC-39); the caller saves it. */
export function changeMemberRole(
  actor: Actor,
  member: Member,
  role: Member["role"],
): Member {
  if (!authorize(actor, "member:change_role", { teamId: member.teamId })) {
    throw new ForbiddenError("member:change_role");
  }
  if (member.userId === actor.userId) {
    throw new ValidationError("role", "You cannot change your own role");
  }
  return Object.freeze({ ...member, role });
}
