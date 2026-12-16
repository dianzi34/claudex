"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { ForbiddenError } from "@/domain/auth";
import { createTask } from "@/domain/tasks";
import { currentActor } from "@/infra/auth/current-actor";
import { getContainer } from "@/infra/container";
import {
  parseCreateTaskForm,
  type CreateTaskField,
} from "@/app/tasks/parse-create-task-form";

export interface CreateTaskFormState {
  readonly errors: Partial<Record<CreateTaskField | "form", string>>;
  readonly createdId?: string;
}

export async function createTaskAction(
  _previous: CreateTaskFormState,
  form: FormData,
): Promise<CreateTaskFormState> {
  const actor = await currentActor();
  if (!actor) return { errors: { form: "Sign in first." } };

  const parsed = parseCreateTaskForm(form);
  if (!parsed.ok) return { errors: parsed.errors };

  const { tasks, now } = getContainer();
  try {
    const task = createTask(parsed.data, actor, { now, newId: randomUUID });
    await tasks.save(task);
    revalidatePath("/tasks");
    return { errors: {}, createdId: task.id };
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { errors: { form: "Only owners and admins can create tasks." } };
    }
    throw error;
  }
}
