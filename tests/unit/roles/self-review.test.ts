import { describe, expect, it } from "vitest";
import type { AgentId, Version } from "@/domain/ports";
import { assertNotSelfReview } from "@/domain/roles";
import { ValidationError } from "@/domain/workflow";

function versionBy(writer: AgentId): Version {
  return {
    index: 0,
    content: "first draft",
    writer,
    reviewer: null,
    verdicts: null,
    createdAt: "2026-12-14T00:00:00.000Z",
  };
}

describe("AC-26 an agent cannot review its own version", () => {
  it.each(["claude", "codex"] as const)(
    "AC-26 throws ValidationError on reviewer when %s reviews its own version",
    (agent) => {
      const version = versionBy(agent);
      const before = structuredClone(version);
      let error: unknown;
      try {
        assertNotSelfReview(version, agent);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ValidationError);
      expect(error).toMatchObject({ field: "reviewer" });
      expect(version).toEqual(before);
    },
  );

  it.each([
    { writer: "claude", reviewer: "codex" },
    { writer: "codex", reviewer: "claude" },
  ] as const)(
    "AC-26 returns nothing when $reviewer reviews $writer's version",
    ({ writer, reviewer }) => {
      const version = versionBy(writer);
      const before = structuredClone(version);
      expect(assertNotSelfReview(version, reviewer)).toBeUndefined();
      expect(version).toEqual(before);
    },
  );
});
