import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Actor } from "@/domain/ports";
import { getContainer } from "@/infra/container";

let signedIn: Actor | null = null;
vi.mock("@/infra/auth/current-actor", () => ({
  currentActor: async () => signedIn,
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const actions = await import("@/app/admin/actions");

const TEAM = "team-admin-tests";
const admin: Actor = { userId: "ada", teamId: TEAM, role: "admin" };
const owner: Actor = { userId: "olly", teamId: TEAM, role: "owner" };

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const { teams } = getContainer();

beforeEach(async () => {
  signedIn = admin;
  for (const t of await teams.listTemplates(TEAM)) {
    await teams.deleteTemplate(TEAM, t.id);
  }
  await teams.saveMember({
    userId: "olly",
    teamId: TEAM,
    name: "Olly",
    role: "owner",
  });
});

describe("admin actions (issue #37)", () => {
  it("invites a member by GitHub username", async () => {
    const state = await actions.inviteAction(
      {},
      form({ userId: "NewPerson", name: "New Person", role: "collaborator" }),
    );
    expect(state).toEqual({ done: 1 });
    expect(await teams.getMember(TEAM, "newperson")).toMatchObject({
      role: "collaborator",
    });
  });

  it("reports an invalid invite and an existing member", async () => {
    expect(
      (
        await actions.inviteAction(
          {},
          form({ userId: "", name: "", role: "admin" }),
        )
      ).error,
    ).toMatch(/GitHub username/);
    expect(
      (
        await actions.inviteAction(
          {},
          form({ userId: "olly", name: "Olly", role: "owner" }),
        )
      ).error,
    ).toBe("This user is already a member");
  });

  it("changes a member's role", async () => {
    const state = await actions.changeRoleAction(
      {},
      form({ userId: "olly", role: "collaborator" }),
    );
    expect(state).toEqual({ done: 1 });
    expect((await teams.getMember(TEAM, "olly"))?.role).toBe("collaborator");
    expect(
      (
        await actions.changeRoleAction(
          {},
          form({ userId: "ghost", role: "owner" }),
        )
      ).error,
    ).toBe("Member not found.");
    expect(
      (
        await actions.changeRoleAction(
          {},
          form({ userId: "olly", role: "boss" }),
        )
      ).error,
    ).toBe("Choose a role.");
  });

  it("creates, edits and deletes a template", async () => {
    await actions.saveTemplateAction(
      {},
      form({ name: "Blog", items: "Title\nUnder 800 words" }),
    );
    const [created] = await teams.listTemplates(TEAM);
    expect(created).toMatchObject({
      name: "Blog",
      items: ["Title", "Under 800 words"],
    });

    await actions.saveTemplateAction(
      {},
      form({ id: created!.id, name: "Blog post", items: "Title" }),
    );
    expect(await teams.listTemplates(TEAM)).toMatchObject([
      { id: created!.id, name: "Blog post" },
    ]);

    await actions.deleteTemplateAction({}, form({ id: created!.id }));
    expect(await teams.listTemplates(TEAM)).toEqual([]);

    expect(
      (
        await actions.saveTemplateAction(
          {},
          form({ name: "Empty", items: "\n" }),
        )
      ).error,
    ).toMatch(/1 to 20 items/);
  });

  it("refuses every admin action for a non-admin who calls it directly", async () => {
    signedIn = owner;
    const results = await Promise.all([
      actions.inviteAction({}, form({ userId: "x", name: "X", role: "owner" })),
      actions.changeRoleAction({}, form({ userId: "olly", role: "admin" })),
      actions.saveTemplateAction({}, form({ name: "T", items: "a" })),
      actions.deleteTemplateAction({}, form({ id: "anything" })),
    ]);
    expect(results.map((r) => r.error)).toEqual(
      Array(4).fill("Only admins can do that."),
    );
    expect(await teams.getMember(TEAM, "x")).toBeNull();
  });

  it("asks a signed-out user to sign in", async () => {
    signedIn = null;
    expect(
      (await actions.deleteTemplateAction({}, form({ id: "x" }))).error,
    ).toBe("Sign in first.");
  });
});
