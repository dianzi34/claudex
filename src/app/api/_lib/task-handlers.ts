import type { z } from "zod";
import {
  createCommentRequest,
  createTaskRequest,
  ownerDecisionRequest,
  ERROR_STATUS,
  errorBody,
  type ErrorCode,
} from "@/contracts";
import { authorize, type Action } from "@/domain/auth";
import type { Actor, Comment, Task, TaskRepository } from "@/domain/ports";
import { createTask } from "@/domain/tasks";
import {
  InvalidTransitionError,
  transition,
  ValidationError,
  type WorkflowEvent,
} from "@/domain/workflow";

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

/** 400 with the first failing field (top-level key), as in docs/API.md. */
function invalid(error: z.ZodError): HandlerResult {
  const issue = error.issues[0];
  const field = issue?.path[0];
  return fail(
    "VALIDATION_ERROR",
    issue?.message ?? "Invalid request body.",
    field === undefined ? undefined : String(field),
  );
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

/** Maps the workflow's typed errors to 409 / 400; anything else is rethrown. */
function fromDomainError(error: unknown): HandlerResult {
  if (error instanceof InvalidTransitionError) {
    return fail("INVALID_TRANSITION", error.message);
  }
  if (error instanceof ValidationError) {
    return fail("VALIDATION_ERROR", error.message, error.field);
  }
  throw error;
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
  body: unknown,
): Promise<HandlerResult> {
  const { actor } = deps;
  if (!actor) return unauthenticated();
  if (!authorize(actor, "task:create", { teamId: actor.teamId })) {
    return forbidden();
  }
  const parsed = createTaskRequest.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);
  const task = createTask(parsed.data, actor, deps);
  return { status: 201, body: { task: await deps.tasks.save(task) } };
}

export async function postDecision(
  deps: TaskHandlerDeps,
  id: string,
  body: unknown,
): Promise<HandlerResult> {
  const { actor } = deps;
  if (!actor) return unauthenticated();
  const task = await loadTask(deps, actor, id, "task:decide");
  if (!isTask(task)) return task;
  const parsed = ownerDecisionRequest.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);
  const event: WorkflowEvent =
    parsed.data.decision === "approve"
      ? { type: "OWNER_APPROVE" }
      : { type: "OWNER_REJECT", reason: parsed.data.reason };
  try {
    const workflow = transition(task.workflow, event);
    const saved = await deps.tasks.save({
      ...task,
      workflow,
      updatedAt: deps.now(),
    });
    return { status: 200, body: { task: saved } };
  } catch (error) {
    return fromDomainError(error);
  }
}

export async function postComment(
  deps: TaskHandlerDeps,
  id: string,
  body: unknown,
): Promise<HandlerResult> {
  const { actor } = deps;
  if (!actor) return unauthenticated();
  const task = await loadTask(deps, actor, id, "task:comment");
  if (!isTask(task)) return task;
  const parsed = createCommentRequest.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);
  const { versionIndex, body: text, suggestedItem } = parsed.data;
  if (!task.versions.some((version) => version.index === versionIndex)) {
    return fail(
      "VALIDATION_ERROR",
      "No version with that index.",
      "versionIndex",
    );
  }
  const now = deps.now();
  const comment: Comment = {
    id: deps.newId(),
    versionIndex,
    authorId: actor.userId,
    body: text,
    suggestedItem,
    createdAt: now,
  };
  const saved = await deps.tasks.save({
    ...task,
    comments: [...task.comments, comment],
    updatedAt: now,
  });
  return { status: 201, body: { task: saved } };
}
