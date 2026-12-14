import type { Actor } from "@/domain/ports";

/** Everything an actor can ask to do (PRD Section 5). */
export type Action =
  | "task:list"
  | "task:view"
  | "task:comment"
  | "template:list"
  | "task:create"
  | "task:run_round"
  | "task:decide"
  | "member:list"
  | "member:add"
  | "member:change_role"
  | "template:save"
  | "template:delete";

/** What the action is about: a team and, for task actions, the task's owner. */
export interface Target {
  readonly teamId: string;
  readonly ownerId?: string;
}

const MEMBER_ACTIONS: ReadonlySet<Action> = new Set<Action>([
  "task:list",
  "task:view",
  "task:comment",
  "template:list",
]);

/** Pure permission check (PRD AC-15 … AC-19); `false` maps to 403 FORBIDDEN. */
export function authorize(
  _actor: Actor,
  action: Action,
  _target: Target,
): boolean {
  return MEMBER_ACTIONS.has(action);
}
