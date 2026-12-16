import { describe, expect, it } from "vitest";
import { parseCreateTaskForm } from "@/app/tasks/parse-create-task-form";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  const all: Record<string, string> = {
    title: "Release notes",
    description: "Write the release notes",
    checklist: "Mentions every PR\n\n  Under 300 words  \n",
    maxRevisions: "2",
    mode: "alternate",
    first: "codex",
    ...fields,
  };
  for (const [key, value] of Object.entries(all)) data.set(key, value);
  return data;
}

describe("create-task form (issue #35)", () => {
  it("reads a valid alternate-mode form, one checklist item per line", () => {
    expect(parseCreateTaskForm(form({}))).toEqual({
      ok: true,
      data: {
        title: "Release notes",
        description: "Write the release notes",
        checklist: ["Mentions every PR", "Under 300 words"],
        maxRevisions: 2,
        roleMode: { kind: "alternate", first: "codex" },
      },
    });
  });

  it("reads a fixed writer and reviewer", () => {
    const result = parseCreateTaskForm(
      form({ mode: "fixed", writer: "codex", reviewer: "claude" }),
    );
    expect(result).toMatchObject({
      ok: true,
      data: {
        roleMode: { kind: "fixed", writer: "codex", reviewer: "claude" },
      },
    });
  });

  it("refuses a form with no checklist item", () => {
    const result = parseCreateTaskForm(form({ checklist: " \n \n" }));
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors.checklist).toMatch(/checklist/);
  });

  it.each(["0", "-1", "1.5", "abc", "11"])(
    "refuses the round limit %s",
    (maxRevisions) => {
      const result = parseCreateTaskForm(form({ maxRevisions }));
      expect(!result.ok && result.errors.maxRevisions).toMatch(/Round limit/);
    },
  );

  it("refuses the same agent as writer and reviewer in fixed mode", () => {
    const result = parseCreateTaskForm(
      form({ mode: "fixed", writer: "claude", reviewer: "claude" }),
    );
    expect(!result.ok && result.errors.roleMode).toBe(
      "The writer and the reviewer must be different agents.",
    );
  });

  it("refuses a blank title and description", () => {
    const result = parseCreateTaskForm(form({ title: " ", description: "" }));
    expect(result.ok).toBe(false);
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual([
      "description",
      "title",
    ]);
  });
});
