"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createCommentRequest, ownerDecisionRequest } from "@/contracts";
import { authorize, ForbiddenError } from "@/domain/auth";
import type { Actor, Task } from "@/domain/ports";
import { runRound } from "@/domain/rounds";
import { addComment, decideTask } from "@/domain/tasks";
import { WorkflowError } from "@/domain/workflow";
import { currentActor } from "@/infra/auth/current-actor";
import { getContainer } from "@/infra/container";

export interface ActionState {
  readonly error?: string;
  readonly done?: number; // bumps on success so forms can reset
}

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

/** Loads the task and actor, runs `change`, saves, and maps errors to messages. */
async function update(
  taskId: string,
  change: (task: Task, actor: Actor) => Task,
  previous: ActionState,
): Promise<ActionState> {
  const loaded = await load(taskId);
  if (!loaded) return { error: "Task not found." };
  try {
    await getContainer().tasks.save(change(loaded.task, loaded.actor));
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { error: "You are not allowed to do that." };
    }
    if (error instanceof WorkflowError) return { error: error.message };
    throw error;
  }
  revalidatePath(`/tasks/${taskId}`);
  return { done: (previous.done ?? 0) + 1 };
}

async function load(taskId: string) {
  const actor = await currentActor();
  if (!actor) return null;
  const task = await getContainer().tasks.get(taskId);
  if (!task || task.teamId !== actor.teamId) return null;
  return { task, actor };
}

export async function decideAction(
  taskId: string,
  previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const decision = text(form, "decision");
  const parsed = ownerDecisionRequest.safeParse(
    decision === "reject"
      ? { decision, reason: text(form, "reason") }
      : { decision },
  );
  if (!parsed.success) {
    return { error: "Rejecting needs a reason." };
  }
  const { now } = getContainer();
  return update(
    taskId,
    (task, actor) => decideTask(task, actor, parsed.data, { now }),
    previous,
  );
}

export async function commentAction(
  taskId: string,
  previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const suggested = text(form, "suggestedItem").trim();
  const parsed = createCommentRequest.safeParse({
    versionIndex: Number(text(form, "versionIndex")),
    body: text(form, "body"),
    suggestedItem: suggested === "" ? null : suggested,
  });
  if (!parsed.success) {
    return { error: "Write a comment (max 2000 characters)." };
  }
  const { now } = getContainer();
  return update(
    taskId,
    (task, actor) =>
      addComment(task, actor, parsed.data, { now, newId: randomUUID }),
    previous,
  );
}

/**
 * Runs one agent step (one write or one review) for the task's owner (#45).
 * The task is saved even when the agent failed, so the failure is recorded
 * and the owner can retry.
 */
export async function runStepAction(
  taskId: string,
  previous: ActionState,
): Promise<ActionState> {
  const loaded = await load(taskId);
  if (!loaded) return { error: "Task not found." };
  const { task, actor } = loaded;
  if (
    !authorize(actor, "task:run_round", {
      teamId: task.teamId,
      ownerId: task.ownerId,
    })
  ) {
    return { error: "You are not allowed to do that." };
  }
  const { tasks, agents, now } = getContainer();
  let agentError: string | null;
  try {
    const result = await runRound(task, { agents, now });
    await tasks.save(result.task);
    agentError = result.agentError?.message ?? null;
  } catch (error) {
    if (error instanceof WorkflowError) return { error: error.message };
    throw error;
  }
  revalidatePath(`/tasks/${taskId}`);
  const done = (previous.done ?? 0) + 1;
  return agentError
    ? { error: `The agent failed: ${agentError} You can retry.`, done }
    : { done };
}
