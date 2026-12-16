import { randomUUID } from "node:crypto";
import type {
  HandlerResult,
  TaskHandlerDeps,
} from "@/app/api/_lib/task-handlers";
import { currentActor } from "@/infra/auth/current-actor";
import { getContainer } from "@/infra/container";

/** Handler deps for this request: the session's actor and the container. */
export async function requestDeps(): Promise<TaskHandlerDeps> {
  const { tasks, now } = getContainer();
  return { actor: await currentActor(), tasks, now, newId: randomUUID };
}

/** The request's JSON body, or undefined when it isn't valid JSON. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export function toResponse(result: HandlerResult): Response {
  return Response.json(result.body, { status: result.status });
}
