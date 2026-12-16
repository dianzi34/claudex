import { describe, expect, it } from "vitest";
import { DEFAULT_TEAM_ID, resolveActor } from "@/infra/auth/resolve-actor";
import { InMemoryTeamRepository } from "@/infra/fakes/in-memory-team-repository";

describe("resolveActor (AC-35 wired to the team repository)", () => {
  it("AC-35 makes the first user admin and later users collaborators", async () => {
    const teams = new InMemoryTeamRepository();
    const first = await resolveActor(teams, { id: "u1", name: "Ada" });
    const second = await resolveActor(teams, { id: "u2", name: "Bo" });

    expect(first).toEqual({
      userId: "u1",
      teamId: DEFAULT_TEAM_ID,
      role: "admin",
    });
    expect(second.role).toBe("collaborator");
    expect(await teams.listMembers(DEFAULT_TEAM_ID)).toHaveLength(2);
  });

  it("AC-35 keeps the stored role of an existing member", async () => {
    const teams = new InMemoryTeamRepository();
    await teams.saveMember({
      userId: "u2",
      teamId: DEFAULT_TEAM_ID,
      name: "Bo",
      role: "owner",
    });

    const actor = await resolveActor(teams, { id: "u2", name: "Bo" });

    expect(actor.role).toBe("owner");
    expect(await teams.listMembers(DEFAULT_TEAM_ID)).toHaveLength(1);
  });
});
