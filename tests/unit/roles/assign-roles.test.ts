import { describe, expect, it } from "vitest";
import type { AgentId, RoleMode } from "@/domain/ports";
import { assignRoles } from "@/domain/roles";

const AGENTS: readonly AgentId[] = ["claude", "codex"];

describe("AC-21 fixed mode returns the configured pair", () => {
  it.each(
    AGENTS.flatMap((writer) =>
      AGENTS.filter((reviewer) => reviewer !== writer).flatMap((reviewer) =>
        [0, 1, 2, 7].map((round) => ({ writer, reviewer, round })),
      ),
    ),
  )(
    "AC-21 $writer writes and $reviewer reviews in round $round",
    ({ writer, reviewer, round }) => {
      const mode: RoleMode = { kind: "fixed", writer, reviewer };
      expect(assignRoles(mode, round)).toEqual({ writer, reviewer });
    },
  );

  it("AC-21 leaves the mode unchanged", () => {
    const mode: RoleMode = {
      kind: "fixed",
      writer: "codex",
      reviewer: "claude",
    };
    const before = structuredClone(mode);
    assignRoles(mode, 3);
    expect(mode).toEqual(before);
  });
});
