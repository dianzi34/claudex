import { ERROR_STATUS, errorBody, type ErrorCode } from "@/contracts";
import { authorize, type Action } from "@/domain/auth";
import type { Actor, Task, TaskRepository } from "@/domain/ports";

/**
 * Framework-free handlers for the task routes (docs/API.md, PRD Section 7).
 * The route files resolve the actor from the session and pass it in, so the
 * handlers can be tested without Next.js.
 */
export interface TaskHandlerDeps {
  /** The signed-in actor, or null when signed out. */
  readonly actor: Actor | null;
  readonly tasks: TaskRepository;
  /** Current time as ISO 8601. */
  readonly now: () => string;
  /** A new unique id. */
  readonly newId: () => string;
}

export interface HandlerResult {
  readonly status: number;
  readonly body: unknown;
}

function fail(code: ErrorCode, message: string, field?: string): HandlerResult {
  return { status: ERROR_STATUS[code], body: errorBody(code, message, field) };
}

const unauthenticated = () => fail("UNAUTHENTICATED", "Sign in first.");
const forbidden = () => fail("FORBIDDEN", "You can't do that on this task.");

/**
 * Loads a task and checks `action` on it. Returns the task, or the error
 * result: 404 for an unknown id, 403 when `authorize` refuses (including a
 * task of another team).
 */
async function loadTask(
  deps: TaskHandlerDeps,
  actor: Actor,
  id: string,
  action: Action,
): Promise<Task | HandlerResult> {
  const task = await deps.tasks.get(id);
  if (!task) return fail("NOT_FOUND", "No task with that id.");
  const target = { teamId: task.teamId, ownerId: task.ownerId };
  if (!authorize(actor, action, target)) return forbidden();
  return task;
}

function isTask(value: Task | HandlerResult): value is Task {
  return !("status" in value);
}

export async function listTasks(deps: TaskHandlerDeps): Promise<HandlerResult> {
  const { actor } = deps;
  if (!actor) return unauthenticated();
  if (!authorize(actor, "task:list", { teamId: actor.teamId })) {
    return forbidden();
  }
  return {
    status: 200,
    body: { tasks: await deps.tasks.listByTeam(actor.teamId) },
  };
}

export async function getTask(
  deps: TaskHandlerDeps,
  id: string,
): Promise<HandlerResult> {
  const { actor } = deps;
  if (!actor) return unauthenticated();
  const task = await loadTask(deps, actor, id, "task:view");
  if (!isTask(task)) return task;
  return { status: 200, body: { task } };
}

export async function postTask(
  deps: TaskHandlerDeps,
  _body: unknown,
): Promise<HandlerResult> {
  if (!deps.actor) return unauthenticated();
  throw new Error("postTask: not implemented");
}

export async function postDecision(
  deps: TaskHandlerDeps,
  _id: string,
  _body: unknown,
): Promise<HandlerResult> {
  if (!deps.actor) return unauthenticated();
  throw new Error("postDecision: not implemented");
}

export async function postComment(
  deps: TaskHandlerDeps,
  _id: string,
  _body: unknown,
): Promise<HandlerResult> {
  if (!deps.actor) return unauthenticated();
  throw new Error("postComment: not implemented");
}
