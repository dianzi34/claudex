/**
 * Day-0 contract (#32): request schemas and error codes shared by the route
 * handlers, the UI forms and the tests. Routes are listed in docs/API.md.
 */
import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);

export const agentIdSchema = z.enum(["claude", "codex"]);
export const roleSchema = z.enum(["owner", "collaborator", "admin"]);

export const roleModeSchema = z
  .discriminatedUnion("kind", [
    z.object({
      kind: z.literal("fixed"),
      writer: agentIdSchema,
      reviewer: agentIdSchema,
    }),
    z.object({ kind: z.literal("alternate"), first: agentIdSchema }),
  ])
  .refine((mode) => mode.kind !== "fixed" || mode.writer !== mode.reviewer, {
    message: "writer and reviewer must be different agents",
    path: ["reviewer"],
  });

/** POST /api/tasks */
export const createTaskRequest = z.object({
  title: text(120),
  description: text(5000),
  checklist: z.array(text(300)).min(1).max(20),
  maxRevisions: z.number().int().min(1).max(10).default(3),
  roleMode: roleModeSchema,
});
export type CreateTaskRequest = z.infer<typeof createTaskRequest>;

/** POST /api/tasks/:id/decision */
export const ownerDecisionRequest = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({ decision: z.literal("reject"), reason: text(2000) }),
]);
export type OwnerDecisionRequest = z.infer<typeof ownerDecisionRequest>;

/** POST /api/tasks/:id/comments */
export const createCommentRequest = z.object({
  versionIndex: z.number().int().min(0),
  body: text(2000),
  suggestedItem: text(300).nullable().default(null),
});
export type CreateCommentRequest = z.infer<typeof createCommentRequest>;

/** POST /api/team/members */
export const addMemberRequest = z.object({
  userId: text(100),
  name: text(100),
  role: z.enum(["owner", "collaborator"]),
});
export type AddMemberRequest = z.infer<typeof addMemberRequest>;

/** PATCH /api/team/members/:userId */
export const changeRoleRequest = z.object({ role: roleSchema });
export type ChangeRoleRequest = z.infer<typeof changeRoleRequest>;

/** POST /api/team/templates and PUT /api/team/templates/:id */
export const saveTemplateRequest = z.object({
  name: text(100),
  items: z.array(text(300)).min(1).max(20),
});
export type SaveTemplateRequest = z.infer<typeof saveTemplateRequest>;

/** Error codes returned in `{ error: { code, message } }`, with their HTTP status. */
export const ERROR_STATUS = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 400,
  INVALID_TRANSITION: 409,
  AGENT_FAILED: 502,
} as const;
export type ErrorCode = keyof typeof ERROR_STATUS;

export interface ErrorBody {
  readonly error: {
    readonly code: ErrorCode;
    readonly message: string;
    readonly field?: string;
  };
}

export function errorBody(
  code: ErrorCode,
  message: string,
  field?: string,
): ErrorBody {
  return {
    error: field === undefined ? { code, message } : { code, message, field },
  };
}
