import type { Role } from "@/domain/ports";
import { ValidationError } from "@/domain/workflow";

/** Role for someone joining a team that has `memberCount` members (PRD AC-35). */
export function roleForNewMember(memberCount: number): Role {
  if (!Number.isInteger(memberCount) || memberCount < 0) {
    throw new ValidationError(
      "memberCount",
      "memberCount must be a non-negative integer",
    );
  }
  return memberCount === 0 ? "admin" : "collaborator";
}
