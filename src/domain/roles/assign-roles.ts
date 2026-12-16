import type { AgentId, RoleMode } from "@/domain/ports";
import { ValidationError } from "@/domain/workflow/errors";

export interface RoleAssignment {
  readonly writer: AgentId;
  readonly reviewer: AgentId;
}

export function assignRoles(mode: RoleMode, round: number): RoleAssignment {
  if (mode.kind === "fixed" && mode.writer === mode.reviewer) {
    throw new ValidationError(
      "reviewer",
      "The reviewer must be a different agent from the writer",
    );
  }
  if (!Number.isInteger(round) || round < 0) {
    throw new ValidationError("round", "round must be a non-negative integer");
  }
  if (mode.kind === "fixed") {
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
