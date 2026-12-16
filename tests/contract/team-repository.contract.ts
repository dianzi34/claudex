/** Shared contract suite for every TeamRepository (#32); see task-repository.contract.ts. */
import { beforeEach, describe, expect, it } from "vitest";
import type { Member, TeamRepository } from "@/domain/ports";

const member = (
  userId: string,
  name: string,
  overrides: Partial<Member> = {},
): Member => ({
  userId,
  teamId: "team-1",
  name,
  role: "collaborator",
  ...overrides,
});

export function describeTeamRepositoryContract(
  name: string,
  make: () => TeamRepository | Promise<TeamRepository>,
): void {
  describe(`TeamRepository contract: ${name}`, () => {
    let repo: TeamRepository;

    beforeEach(async () => {
      repo = await make();
    });

    it("returns null for a user who is not a member of the team", async () => {
      await repo.saveMember(member("u1", "Ann"));
      expect(await repo.getMember("team-1", "u2")).toBeNull();
      expect(await repo.getMember("team-2", "u1")).toBeNull();
    });

    it("saves members and lists the team's members by name", async () => {
      await repo.saveMember(member("u2", "Bo"));
      await repo.saveMember(member("u1", "Ann", { role: "admin" }));
      await repo.saveMember(member("u3", "Cy", { teamId: "team-2" }));
      expect(await repo.getMember("team-1", "u1")).toEqual(
        member("u1", "Ann", { role: "admin" }),
      );
      expect((await repo.listMembers("team-1")).map((m) => m.name)).toEqual([
        "Ann",
        "Bo",
      ]);
    });

    it("changes a member's role when saved again", async () => {
      await repo.saveMember(member("u1", "Ann"));
      await repo.saveMember(member("u1", "Ann", { role: "owner" }));
      expect((await repo.getMember("team-1", "u1"))?.role).toBe("owner");
      expect(await repo.listMembers("team-1")).toHaveLength(1);
    });

    it("saves, lists, replaces and deletes templates per team", async () => {
      const pr = {
        id: "t1",
        teamId: "team-1",
        name: "PR description",
        items: ["Links the issue"],
      };
      const api = {
        id: "t2",
        teamId: "team-1",
        name: "API endpoint",
        items: ["Validates input"],
      };
      await repo.saveTemplate(pr);
      await repo.saveTemplate(api);
      await repo.saveTemplate({ ...pr, id: "t3", teamId: "team-2" });
      expect((await repo.listTemplates("team-1")).map((t) => t.name)).toEqual([
        "API endpoint",
        "PR description",
      ]);

      await repo.saveTemplate({
        ...pr,
        items: ["Links the issue", "Lists the tests"],
      });
      expect(
        (await repo.listTemplates("team-1")).find((t) => t.id === "t1")?.items,
      ).toHaveLength(2);

      await repo.deleteTemplate("team-1", "t1");
      await repo.deleteTemplate("team-1", "missing");
      expect((await repo.listTemplates("team-1")).map((t) => t.id)).toEqual([
        "t2",
      ]);
      expect(await repo.listTemplates("team-2")).toHaveLength(1);
    });

    it("keeps templates with the same id apart per team", async () => {
      const mine = {
        id: "t1",
        teamId: "team-1",
        name: "PR description",
        items: ["Links the issue"],
      };
      await repo.saveTemplate(mine);
      // Another team saving the same id must not change or move team-1's template.
      await repo.saveTemplate({
        id: "t1",
        teamId: "team-2",
        name: "Other team",
        items: ["Something else"],
      });
      expect(await repo.listTemplates("team-1")).toEqual([mine]);
      expect((await repo.listTemplates("team-2")).map((t) => t.name)).toEqual([
        "Other team",
      ]);

      await repo.deleteTemplate("team-2", "t1");
      expect(await repo.listTemplates("team-1")).toEqual([mine]);
      expect(await repo.listTemplates("team-2")).toEqual([]);
    });
  });
}
