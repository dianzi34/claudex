import type { Actor, Role } from "@/domain/ports";

export const TEAM = "team-1";
export const OTHER_TEAM = "team-2";

/** An actor in `TEAM` unless overridden. */
export function actor(role: Role, overrides: Partial<Actor> = {}): Actor {
  return { userId: `${role}-1`, teamId: TEAM, role, ...overrides };
}

export const ROLES: readonly Role[] = ["owner", "collaborator", "admin"];
