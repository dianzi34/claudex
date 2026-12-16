import { ERROR_STATUS, errorBody, type ErrorCode } from "@/contracts";
import type { Actor, TaskRepository } from "@/domain/ports";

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

export async function listTasks(deps: TaskHandlerDeps): Promise<HandlerResult> {
  if (!deps.actor) return unauthenticated();
  throw new Error("listTasks: not implemented");
}

export async function getTask(
  deps: TaskHandlerDeps,
  _id: string,
): Promise<HandlerResult> {
  if (!deps.actor) return unauthenticated();
  throw new Error("getTask: not implemented");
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
