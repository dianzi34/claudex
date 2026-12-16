import { describe, expect, it } from "vitest";
import type { AgentId, RoleMode } from "@/domain/ports";
import { assignRoles } from "@/domain/roles";
import { ValidationError } from "@/domain/workflow";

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

describe("AC-22 fixed mode refuses the same agent in both roles", () => {
  it.each(AGENTS)(
    "AC-22 throws ValidationError on reviewer when %s writes and reviews",
    (agent) => {
      const mode: RoleMode = { kind: "fixed", writer: agent, reviewer: agent };
      const before = structuredClone(mode);
      let error: unknown;
      try {
        assignRoles(mode, 0);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ValidationError);
      expect(error).toMatchObject({ field: "reviewer" });
      expect(mode).toEqual(before);
    },
  );
});

describe("AC-23 alternate mode swaps the roles every round", () => {
  it.each([
    { first: "claude", round: 0, writer: "claude", reviewer: "codex" },
    { first: "claude", round: 1, writer: "codex", reviewer: "claude" },
    { first: "claude", round: 2, writer: "claude", reviewer: "codex" },
    { first: "claude", round: 3, writer: "codex", reviewer: "claude" },
    { first: "codex", round: 0, writer: "codex", reviewer: "claude" },
    { first: "codex", round: 1, writer: "claude", reviewer: "codex" },
    { first: "codex", round: 2, writer: "codex", reviewer: "claude" },
    { first: "codex", round: 3, writer: "claude", reviewer: "codex" },
  ] as const)(
    "AC-23 first=$first, round $round: $writer writes, $reviewer reviews",
    ({ first, round, writer, reviewer }) => {
      const mode: RoleMode = { kind: "alternate", first };
      const before = structuredClone(mode);
      expect(assignRoles(mode, round)).toEqual({ writer, reviewer });
      expect(mode).toEqual(before);
    },
  );
});

describe("AC-25 round must be a non-negative integer", () => {
  const modes: readonly RoleMode[] = [
    { kind: "fixed", writer: "claude", reviewer: "codex" },
    { kind: "alternate", first: "codex" },
  ];
  it.each(
    modes.flatMap((mode) =>
      [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY].map((round) => ({
        mode,
        round,
      })),
    ),
  )(
    "AC-25 $mode.kind mode throws ValidationError on round for $round",
    ({ mode, round }) => {
      let error: unknown;
      try {
        assignRoles(mode, round);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ValidationError);
      expect(error).toMatchObject({ field: "round" });
    },
  );

  it("AC-25 checks the mode before the round", () => {
    const mode: RoleMode = {
      kind: "fixed",
      writer: "codex",
      reviewer: "codex",
    };
    expect(() => assignRoles(mode, -1)).toThrow(
      expect.objectContaining({ field: "reviewer" }),
    );
  });
});
