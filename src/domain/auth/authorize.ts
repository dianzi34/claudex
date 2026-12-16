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

const ROLE_ACTIONS: Readonly<Record<Actor["role"], ReadonlySet<Action>>> = {
  owner: new Set<Action>(["task:create"]),
  admin: new Set<Action>([
    "task:create",
    "member:list",
    "member:add",
    "member:change_role",
    "template:save",
    "template:delete",
  ]),
  collaborator: new Set<Action>(),
};

const TASK_OWNER_ACTIONS: ReadonlySet<Action> = new Set<Action>([
  "task:run_round",
  "task:decide",
]);

/** Pure permission check (PRD AC-15 … AC-19); `false` maps to 403 FORBIDDEN. */
export function authorize(
  actor: Actor,
  action: Action,
  target: Target,
): boolean {
  if (actor.teamId !== target.teamId) return false;
  if (TASK_OWNER_ACTIONS.has(action)) {
    return target.ownerId !== undefined && target.ownerId === actor.userId;
  }
  return MEMBER_ACTIONS.has(action) || ROLE_ACTIONS[actor.role].has(action);
}
