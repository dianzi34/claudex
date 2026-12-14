import type { AgentId, Version } from "@/domain/ports";
import { ValidationError } from "@/domain/workflow/errors";

export function assertNotSelfReview(version: Version, reviewer: AgentId): void {
  if (version.writer === reviewer) {
    throw new ValidationError(
      "reviewer",
      `${reviewer} wrote version ${version.index} and cannot review it`,
    );
  }
}
