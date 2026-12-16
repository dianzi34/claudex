# ClaudeX — HTTP API

Status: Day-0 contract (#32). Owner: Xinyu Li. Reviewer: Bo Pang.

Request schemas live in `src/contracts/index.ts` (zod); shared types (`Task`,
`Version`, `Member`, …) live in `src/domain/ports.ts`. Every route needs a
signed-in user; the actor's team and role come from the session, never from
the request body. Permission checks use `authorize(actor, action)` (#34).
The task routes are thin wrappers around the handlers in
`src/app/api/_lib/task-handlers.ts` (PRD Section 7, #65).

## Routes

| Method | Path                        | Body (schema)          | Allowed roles   | Success                                  |
| ------ | --------------------------- | ---------------------- | --------------- | ---------------------------------------- |
| GET    | `/api/tasks`                | —                      | all             | `200 { tasks: Task[] }`                  |
| POST   | `/api/tasks`                | `createTaskRequest`    | owner, admin    | `201 { task: Task }`                     |
| GET    | `/api/tasks/:id`            | —                      | all (same team) | `200 { task: Task }`                     |
| POST   | `/api/tasks/:id/rounds`     | —                      | task owner      | `200 { task: Task }`                     |
| POST   | `/api/tasks/:id/decision`   | `ownerDecisionRequest` | task owner      | `200 { task: Task }`                     |
| POST   | `/api/tasks/:id/comments`   | `createCommentRequest` | all (same team) | `201 { task: Task }`                     |
| GET    | `/api/team/members`         | —                      | admin           | `200 { members: Member[] }`              |
| POST   | `/api/team/members`         | `addMemberRequest`     | admin           | `201 { member: Member }`                 |
| PATCH  | `/api/team/members/:userId` | `changeRoleRequest`    | admin           | `200 { member: Member }`                 |
| GET    | `/api/team/templates`       | —                      | all             | `200 { templates: ChecklistTemplate[] }` |
| POST   | `/api/team/templates`       | `saveTemplateRequest`  | admin           | `201 { template: ChecklistTemplate }`    |
| PUT    | `/api/team/templates/:id`   | `saveTemplateRequest`  | admin           | `200 { template: ChecklistTemplate }`    |
| DELETE | `/api/team/templates/:id`   | —                      | admin           | `204`                                    |

### `POST /api/tasks/:id/rounds`

Runs **one** agent step and returns (one step per request keeps each Vercel
function call short):

- `pending` or `generating`/`revising` → the writer for this round writes a
  version (`START_GENERATION` if needed, then `SUBMIT_RESULT`). The same call
  is the retry after a Worker failure.
- `in_review` → the reviewer (never the version's writer) returns one verdict
  per checklist item. All pass → `REVIEW_APPROVE`; otherwise
  `REVIEW_REJECT`, which goes to `revising`, or to `awaiting_human` when the
  round limit is reached.
- If the writer throws `AgentError`, the task records `WORKER_FAIL` and the
  route returns `502 AGENT_FAILED`; the task can be retried. If the reviewer
  throws, the task is left unchanged and the route also returns `502`.
- Any other state → `409 INVALID_TRANSITION`.

## Errors

Every error response is `{ "error": { "code", "message", "field"? } }`.

| Code                 | HTTP | When                                                                            |
| -------------------- | ---- | ------------------------------------------------------------------------------- |
| `UNAUTHENTICATED`    | 401  | No session                                                                      |
| `FORBIDDEN`          | 403  | `authorize` refuses the action, or the task is in another team                  |
| `NOT_FOUND`          | 404  | No task / member / template with that id in the actor's team                    |
| `VALIDATION_ERROR`   | 400  | Body fails its zod schema, or the domain throws `ValidationError` (`field` set) |
| `INVALID_TRANSITION` | 409  | The domain throws `InvalidTransitionError`                                      |
| `AGENT_FAILED`       | 502  | The agent provider failed or timed out (`AgentError`)                           |

## Modes

`APP_MODE=demo` (the default) uses `DemoAgentProvider` for both agents:
prepared, deterministic responses, no API keys. Real Anthropic / OpenAI
providers are used only when `APP_MODE=live` and the matching key is set.
The choice is made in one place, `src/infra/container.ts`.
