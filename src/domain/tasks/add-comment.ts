import { authorize, ForbiddenError } from "@/domain/auth";
import type { Actor, Task } from "@/domain/ports";
import { ValidationError } from "@/domain/workflow";

/** Same shape as `createCommentRequest`. */
export interface NewComment {
  readonly versionIndex: number;
  readonly body: string;
  readonly suggestedItem: string | null;
}

/** Appends a comment on one of the task's versions (PRD AC-37). */
export function addComment(
  task: Task,
  actor: Actor,
  input: NewComment,
  deps: { readonly now: () => string; readonly newId: () => string },
): Task {
  if (!authorize(actor, "task:comment", { teamId: task.teamId })) {
    throw new ForbiddenError("task:comment");
  }
  if (!task.versions.some((v) => v.index === input.versionIndex)) {
    throw new ValidationError("versionIndex", "There is no such version");
  }
  const now = deps.now();
  const comment = Object.freeze({
    id: deps.newId(),
    versionIndex: input.versionIndex,
    authorId: actor.userId,
    body: input.body,
    suggestedItem: input.suggestedItem,
    createdAt: now,
  });
  return Object.freeze({
    ...task,
    comments: Object.freeze([...task.comments, comment]),
    updatedAt: now,
  });
}
