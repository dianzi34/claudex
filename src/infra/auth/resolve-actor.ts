import { roleForNewMember } from "@/domain/auth";
import type { Actor, TeamRepository } from "@/domain/ports";

/** P3 has one team; multi-team support is out of scope. */
export const DEFAULT_TEAM_ID = "team-default";

export interface SignedInUser {
  readonly id: string;
  readonly name: string;
}

/**
 * The actor for a signed-in user. A user who is not a member yet joins the
 * default team with the role from `roleForNewMember` (PRD AC-35).
 */
export async function resolveActor(
  teams: TeamRepository,
  user: SignedInUser,
): Promise<Actor> {
  const existing = await teams.getMember(DEFAULT_TEAM_ID, user.id);
  const member =
    existing ??
    (await teams.saveMember({
      userId: user.id,
      teamId: DEFAULT_TEAM_ID,
      name: user.name,
      role: roleForNewMember((await teams.listMembers(DEFAULT_TEAM_ID)).length),
    }));
  return { userId: member.userId, teamId: member.teamId, role: member.role };
}
