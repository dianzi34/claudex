import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/domain/auth";
import type { Actor } from "@/domain/ports";
import { buildTemplate } from "@/domain/team";

const admin: Actor = { userId: "ada", teamId: "team-1", role: "admin" };

describe("AC-40 admins save checklist templates", () => {
  it("AC-40 returns a frozen template with trimmed, non-empty items", () => {
    const template = buildTemplate(
      admin,
      {
        name: "  Blog post ",
        items: [" Has a title ", "", "  ", "Under 800 words"],
      },
      "tpl-1",
    );
    expect(template).toEqual({
      id: "tpl-1",
      teamId: "team-1",
      name: "Blog post",
      items: ["Has a title", "Under 800 words"],
    });
    expect(Object.isFrozen(template)).toBe(true);
    expect(Object.isFrozen(template.items)).toBe(true);
  });

  it.each(["owner", "collaborator"] as const)("AC-40 refuses a %s", (role) => {
    expect(() =>
      buildTemplate({ ...admin, role }, { name: "X", items: ["a"] }, "tpl-1"),
    ).toThrow(ForbiddenError);
  });
});
