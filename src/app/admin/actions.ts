"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  addMemberRequest,
  changeRoleRequest,
  saveTemplateRequest,
} from "@/contracts";
import { authorize, ForbiddenError } from "@/domain/auth";
import type { Actor } from "@/domain/ports";
import { buildTemplate, changeMemberRole, inviteMember } from "@/domain/team";
import { WorkflowError } from "@/domain/workflow";
import { currentActor } from "@/infra/auth/current-actor";
import { getContainer } from "@/infra/container";

export interface AdminState {
  readonly error?: string;
  readonly done?: number;
}

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

const lines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

/** Runs `work` for the signed-in actor and maps domain errors to messages. */
async function run(
  previous: AdminState,
  work: (actor: Actor) => Promise<string | void>,
): Promise<AdminState> {
  const actor = await currentActor();
  if (!actor) return { error: "Sign in first." };
  try {
    const error = await work(actor);
    if (error) return { error };
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { error: "Only admins can do that." };
    }
    if (error instanceof WorkflowError) return { error: error.message };
    throw error;
  }
  revalidatePath("/admin");
  revalidatePath("/tasks");
  return { done: (previous.done ?? 0) + 1 };
}

export async function inviteAction(
  previous: AdminState,
  form: FormData,
): Promise<AdminState> {
  return run(previous, async (actor) => {
    const parsed = addMemberRequest.safeParse({
      userId: text(form, "userId"),
      name: text(form, "name"),
      role: text(form, "role"),
    });
    if (!parsed.success) return "Enter a GitHub username, a name and a role.";
    const { teams } = getContainer();
    const login = parsed.data.userId.trim().toLowerCase();
    const existing = await teams.getMember(actor.teamId, login);
    await teams.saveMember(inviteMember(actor, parsed.data, existing));
  });
}

export async function changeRoleAction(
  previous: AdminState,
  form: FormData,
): Promise<AdminState> {
  return run(previous, async (actor) => {
    const parsed = changeRoleRequest.safeParse({ role: text(form, "role") });
    if (!parsed.success) return "Choose a role.";
    const { teams } = getContainer();
    const member = await teams.getMember(actor.teamId, text(form, "userId"));
    if (!member) return "Member not found.";
    await teams.saveMember(changeMemberRole(actor, member, parsed.data.role));
  });
}

export async function saveTemplateAction(
  previous: AdminState,
  form: FormData,
): Promise<AdminState> {
  return run(previous, async (actor) => {
    const parsed = saveTemplateRequest.safeParse({
      name: text(form, "name"),
      items: lines(text(form, "items")),
    });
    if (!parsed.success) {
      return "A template needs a name and 1 to 20 items, one per line.";
    }
    const id = text(form, "id") || randomUUID();
    await getContainer().teams.saveTemplate(
      buildTemplate(actor, parsed.data, id),
    );
  });
}

export async function deleteTemplateAction(
  previous: AdminState,
  form: FormData,
): Promise<AdminState> {
  return run(previous, async (actor) => {
    if (!authorize(actor, "template:delete", { teamId: actor.teamId })) {
      throw new ForbiddenError("template:delete");
    }
    await getContainer().teams.deleteTemplate(actor.teamId, text(form, "id"));
  });
}
