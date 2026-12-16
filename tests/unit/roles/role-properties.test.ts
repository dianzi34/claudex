import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { AgentId, RoleMode } from "@/domain/ports";
import { assignRoles } from "@/domain/roles";

const agent = fc.constantFrom<AgentId>("claude", "codex");

const validMode: fc.Arbitrary<RoleMode> = fc.oneof(
  agent.map((writer): RoleMode => ({
    kind: "fixed",
    writer,
    reviewer: writer === "claude" ? "codex" : "claude",
  })),
  agent.map((first): RoleMode => ({ kind: "alternate", first })),
);

describe("AC-24 the writer never reviews its own work", () => {
  it("AC-24 writer !== reviewer for any valid mode and round 0..1000", () => {
    fc.assert(
      fc.property(
        validMode,
        fc.integer({ min: 0, max: 1000 }),
        (mode, round) => {
          const { writer, reviewer } = assignRoles(mode, round);
          expect(writer).not.toBe(reviewer);
        },
      ),
    );
  });
});
