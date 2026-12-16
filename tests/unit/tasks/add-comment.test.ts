import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/domain/auth";
import { addComment } from "@/domain/tasks";
import { ValidationError } from "@/domain/workflow";
import { actor, awaitingOwnerTask } from "./fixtures";

const LATER = "2026-12-15T11:00:00.000Z";
const commentDeps = () => ({ now: () => LATER, newId: () => "comment-1" });

describe("AC-37 team members comment on a version", () => {
  it.each(["owner", "collaborator", "admin"] as const)(
    "AC-37 appends a comment by a %s",
    (role) => {
      const a = actor(role);
      const task = awaitingOwnerTask();
      const updated = addComment(
        task,
        a,
        {
          versionIndex: 0,
          body: "Shorter intro?",
          suggestedItem: "Has a summary",
        },
        commentDeps(),
      );

      expect(updated.comments).toEqual([
        {
          id: "comment-1",
          versionIndex: 0,
          authorId: a.userId,
          body: "Shorter intro?",
          suggestedItem: "Has a summary",
          createdAt: LATER,
        },
      ]);
      expect(updated.updatedAt).toBe(LATER);
    },
  );

  it("AC-37 keeps earlier comments first and leaves the input unchanged", () => {
    const task = awaitingOwnerTask();
    const before = structuredClone(task);
    const once = addComment(
      task,
      actor("owner"),
      { versionIndex: 0, body: "first", suggestedItem: null },
      { now: () => LATER, newId: () => "c1" },
    );
    const twice = addComment(
      once,
      actor("collaborator"),
      { versionIndex: 0, body: "second", suggestedItem: null },
      { now: () => LATER, newId: () => "c2" },
    );
    expect(twice.comments.map((c) => c.id)).toEqual(["c1", "c2"]);
    expect(task).toEqual(before);
  });

  it("AC-37 refuses a member of another team", () => {
    const outsider = { ...actor("admin"), teamId: "team-2" };
    expect(() =>
      addComment(
        awaitingOwnerTask(),
        outsider,
        { versionIndex: 0, body: "hi", suggestedItem: null },
        commentDeps(),
      ),
    ).toThrow(ForbiddenError);
  });

  it.each([1, -1])(
    "AC-37 refuses versionIndex %i with no version",
    (versionIndex) => {
      expect(() =>
        addComment(
          awaitingOwnerTask(),
          actor("owner"),
          { versionIndex, body: "hi", suggestedItem: null },
          commentDeps(),
        ),
      ).toThrow(expect.objectContaining({ field: "versionIndex" }));
      expect(() =>
        addComment(
          awaitingOwnerTask(),
          actor("owner"),
          { versionIndex, body: "hi", suggestedItem: null },
          commentDeps(),
        ),
      ).toThrow(ValidationError);
    },
  );
});
