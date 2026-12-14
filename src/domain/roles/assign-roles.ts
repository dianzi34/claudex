import type { AgentId, RoleMode } from "@/domain/ports";
import { ValidationError } from "@/domain/workflow/errors";

export interface RoleAssignment {
  readonly writer: AgentId;
  readonly reviewer: AgentId;
}

export function assignRoles(mode: RoleMode, round: number): RoleAssignment {
  void round;
  if (mode.kind === "fixed") {
    if (mode.writer === mode.reviewer) {
      throw new ValidationError(
        "reviewer",
        "The reviewer must be a different agent from the writer",
      );
    }
    return Object.freeze({ writer: mode.writer, reviewer: mode.reviewer });
  }
  const second = otherAgent(mode.first);
  return round % 2 === 0
    ? Object.freeze({ writer: mode.first, reviewer: second })
    : Object.freeze({ writer: second, reviewer: mode.first });
}

function otherAgent(agent: AgentId): AgentId {
  return agent === "claude" ? "codex" : "claude";
}
