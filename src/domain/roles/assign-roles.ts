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
  throw new ValidationError("mode", "Alternate mode is not supported yet");
}
