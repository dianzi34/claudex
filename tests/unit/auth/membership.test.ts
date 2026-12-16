import { describe, expect, it } from "vitest";
import { roleForNewMember } from "@/domain/auth";
import { ValidationError } from "@/domain/workflow";

describe("AC-35 the role a new member joins with", () => {
  it("AC-35 the first member of a team is admin", () => {
    expect(roleForNewMember(0)).toBe("admin");
  });

  it.each([1, 2, 50])(
    "AC-35 a member who joins after %i others is a collaborator",
    (count) => {
      expect(roleForNewMember(count)).toBe("collaborator");
    },
  );

  it.each([-1, 1.5, Number.NaN])(
    "AC-35 refuses the member count %s",
    (count) => {
      expect(() => roleForNewMember(count)).toThrow(ValidationError);
      expect(() => roleForNewMember(count)).toThrow(
        expect.objectContaining({ field: "memberCount" }),
      );
    },
  );
});
