# ClaudeX — Product Requirements

Status: draft for HW4. Owner: Xinyu Li. Reviewer: Bo Pang.

## 1. Goal

ClaudeX is a multi-agent workbench. A person describes a task and its
acceptance criteria; a **Worker** agent produces a result; a **Reviewer** agent
checks the result against the criteria and sends it back for revision if it
falls short. Revisions are capped so the loop always ends, and a human gives
the final approval.

The value is a predictable loop: every task ends in a known state, and a human
never has to watch agents argue forever.

## 2. Roles

| Role           | Kind  | Can do                                                                                       |
| -------------- | ----- | -------------------------------------------------------------------------------------------- |
| Owner          | Human | Create tasks, set acceptance criteria and the revision cap, give final approval or rejection |
| Collaborator   | Human | View tasks, results and review feedback; cannot approve or reject                            |
| Admin          | Human | Manage team members, their roles and shared checklist templates (P3, Section 5)              |
| Worker agent   | AI    | Produce a result for a task; produce a revised result from review feedback                   |
| Reviewer agent | AI    | Approve a result, or reject it with written feedback tied to the criteria                    |

## 3. Scope

### P0 (must have)

- Create a task with a description, acceptance criteria and a revision cap.
- Worker → Reviewer → (revise) loop driven by a workflow state machine.
- Revision cap: the loop stops and hands control to a human when the cap is hit.
- Human final approval or rejection.
- Invalid actions (for example approving a task that is still generating) are
  refused and leave the task unchanged.

### P1 (later)

- Full per-task history of every transition and every result version.
  Transition history is specified as AC-13; result versions are still later.
- Retry when the Worker fails to produce a result (provider error, timeout).
  Recording a failure and staying ready to retry is specified as AC-14; a
  retry cap is still later.
- Several collaborators seeing updates in real time.
- Human can send a task back for another revision instead of only approve / reject.

### Out of scope

- Real AI provider calls, persistence and UI for the HW4 feature. HW4 builds
  only the pure domain logic (see `docs/ARCHITECTURE.md`).
- Accounts, billing, deployment.

## 4. Workflow State Machine

This is the HW4 feature. It owns the life cycle of one task.

### 4.1 States

| State            | Meaning                                                 | Terminal |
| ---------------- | ------------------------------------------------------- | -------- |
| `pending`        | Task created, Worker has not started                    | no       |
| `generating`     | Worker is producing the first result                    | no       |
| `in_review`      | Reviewer is checking the latest result                  | no       |
| `revising`       | Reviewer rejected; Worker is producing a revised result | no       |
| `awaiting_human` | Waiting for the Owner's final decision                  | no       |
| `completed`      | Owner approved                                          | yes      |
| `rejected`       | Owner rejected                                          | yes      |

### 4.2 Revision round

`revisionRound` counts how many times the Reviewer has sent the task back. It
starts at 0. With `maxRevisions = N`, the Worker may revise at most N times;
the (N+1)-th Reviewer rejection does not start another revision and goes to
the Owner instead. Example with N = 3: rejections 1, 2 and 3 lead to
`revising`; rejection 4 leads to `awaiting_human`.

### 4.3 Acceptance criteria (final)

Each criterion is one testable behaviour. They are grouped into the three TDD
rounds. The design, API and test layout are in
`docs/plans/workflow-state-machine.md`.

**Round 1 — initialisation and generation**

- **AC-01** Given a task description and acceptance criteria, when a workflow
  is created without a revision cap, then it is in `pending`, `revisionRound`
  is 0 and `maxRevisions` is 3; when it is created with a valid cap (for
  example 5), then `maxRevisions` is that value.
- **AC-02** Given a revision cap that is not a positive integer (0, negative,
  or fractional), when a workflow is created, then creation fails with a
  validation error.
- **AC-03** Given a workflow in `pending`, when generation starts, then it
  moves to `generating`.
- **AC-04** Given a workflow in `generating`, when the Worker submits a result,
  then it moves to `in_review` and the result is stored as the latest result.

**Round 2 — review and human approval**

- **AC-05** Given a workflow in `in_review`, when the Reviewer approves, then
  it moves to `awaiting_human`.
- **AC-06** Given a workflow in `in_review` with `revisionRound` below
  `maxRevisions`, when the Reviewer rejects with feedback, then it moves to
  `revising`, `revisionRound` increases by 1 and the feedback is stored.
- **AC-07** Given a workflow in `revising`, when the Worker submits a revised
  result, then it moves to `in_review` and the revised result replaces the
  latest result.
- **AC-08** Given a workflow in `awaiting_human`, when the Owner approves, then
  it moves to `completed`.

**Round 3 — revision cap, errors and edge cases**

- **AC-09** Given a workflow in `in_review` with `revisionRound` equal to
  `maxRevisions`, when the Reviewer rejects, then it moves to `awaiting_human`
  (not `revising`), `revisionRound` does not change, the feedback is stored,
  and the workflow is marked as having reached the cap.
- **AC-10** Given a workflow in `awaiting_human`, when the Owner rejects with
  a reason, then it moves to `rejected` and the reason is stored.
- **AC-11** Given a workflow in any state, when an event that is not allowed
  in that state is applied (including any event in `completed` or `rejected`),
  then the transition fails with an invalid-transition error and the workflow
  is unchanged.
- **AC-12** Given a workflow in `in_review`, when the Reviewer rejects with
  empty or whitespace-only feedback, or given a workflow in `awaiting_human`,
  when the Owner rejects with an empty or whitespace-only reason, then the
  transition fails with a validation error and the workflow is unchanged.

**Round 4 — P1: transition history (HW5)**

- **AC-13** Given a newly created workflow, then its `history` is empty.
  Given any workflow, when an allowed transition succeeds, then one entry
  `{ from, to, eventType }` is appended to `history` (oldest first); for
  example, after `START_GENERATION` and `SUBMIT_RESULT` the history holds
  `pending → generating` and then `generating → in_review`. When a transition
  fails, then `history` is unchanged. Entries carry no timestamps.

**Round 5 — P1: Worker failure and retry (HW5)**

- **AC-14** Given a newly created workflow, then `workerFailures` is 0 and
  `lastWorkerError` is null. Given a workflow in `generating` or `revising`,
  when the Worker reports a failure (`WORKER_FAIL` with an `error` message),
  then the workflow stays in the same state so the Worker can retry,
  `workerFailures` increases by 1 and the message is stored as
  `lastWorkerError`; a later `SUBMIT_RESULT` works as before. When the
  message is empty or whitespace-only, then the transition fails with a
  validation error; when `WORKER_FAIL` is sent in any other state, then it
  fails with an invalid-transition error. In both cases the workflow is
  unchanged. There is no retry cap yet.

**Agent role rotation (P3, #43)**

Two agents (`AgentId = "claude" | "codex"`, `src/domain/ports.ts`) share the
work: in each round one writes and the other reviews. The task's `RoleMode`
is either `fixed` (the same writer and reviewer every round) or `alternate`
(`first` writes in round 0, and the two swap every round). The pure function
`assignRoles(mode, round)` in `src/domain/roles/` returns
`{ writer, reviewer }`. `round` is the version index: 0 is the first version,
1 the first revision, and so on (aligned with `revisionRound`). The mode is
checked before the round. These were drafted as AC-15 … AC-20 in
`docs/p3/PLAN.md` §10 and renumbered because the permission ACs (#34) use
those numbers.

- **AC-21** Given `fixed` mode with different `writer` and `reviewer`, when
  `assignRoles` is called with any valid `round`, then it returns the
  configured pair.
- **AC-22** Given `fixed` mode with `writer === reviewer`, when `assignRoles`
  is called, then it fails with a validation error (`field: "reviewer"`).
- **AC-23** Given `alternate` mode with `first = "claude"`, then in round 0
  claude writes and codex reviews, in round 1 codex writes and claude
  reviews, and round 2 is the same as round 0. The same holds with
  `first = "codex"`, starting from codex.
- **AC-24** (property, checked with fast-check) Given any valid mode and any
  `round` from 0 to 1000, then the writer and the reviewer differ.
- **AC-25** Given a `round` that is negative, fractional, `NaN` or
  `Infinity`, when `assignRoles` is called, then it fails with a validation
  error (`field: "round"`).
- **AC-26** Given a version with a recorded writer, when
  `assertNotSelfReview(version, reviewer)` is called with that same agent as
  the reviewer, then it fails with a validation error (`field: "reviewer"`);
  with the other agent it returns nothing. In both cases the version is
  unchanged.

**Running a round (P3, #45)**

`runRound(task, deps)` in `src/domain/rounds/` performs **one** agent step for
a task and returns the updated task plus the agent error, if there was one
(the caller saves the task). `deps` holds the two `AgentProvider`s and a
`now()` clock; the function does no other I/O. The round is
`workflow.revisionRound`, and roles come from `assignRoles(task.roleMode,
round)` (AC-21 … AC-26). Every successful step sets `updatedAt` to `now()`.

- **AC-27** Given a task in `pending`, `generating` or `revising`, when
  `runRound` is called, then the round's writer is called exactly once (with
  the previous version's content and verdicts when `round > 0`), a version
  `{ index: round, content, writer, reviewer: null, verdicts: null }` is
  appended, and the workflow gets `SUBMIT_RESULT` (after `START_GENERATION`
  when it was `pending`).
- **AC-28** Given a task in `in_review`, when `runRound` is called, then the
  round's reviewer (never the latest version's writer) is called exactly
  once, the latest version stores the reviewer and the verdicts, and the
  workflow gets `REVIEW_APPROVE` when every item passes, otherwise
  `REVIEW_REJECT` with feedback listing each failed item and its reason.
- **AC-29** Given a new task with the demo providers, `alternate` mode with
  `first = "claude"` and the default round limit, when `runRound` is called
  four times, then the task is in `awaiting_human` with two versions: claude
  wrote version 0 and codex reviewed it, codex wrote version 1 and claude
  reviewed it. The result is the same on every run.
- **AC-30** Given a writer that throws `AgentError`, when `runRound` is
  called, then the workflow records `WORKER_FAIL` with the error message, no
  version is added, the error is returned, and a later `runRound` retries the
  write. Given a reviewer that throws `AgentError` or returns a verdict list
  that does not match the checklist, then the task is unchanged, an
  `AgentError` is returned, and a later `runRound` retries the review.
- **AC-31** Given a reviewer that always rejects and a round limit of N, when
  `runRound` is called until the task stops, then it is in `awaiting_human`
  with `reachedCap` true, `revisionRound` N and N + 1 versions. Given a task
  in `awaiting_human`, `completed` or `rejected`, when `runRound` is called,
  then it fails with an invalid-transition error and no agent is called, so
  an agent can never approve or reject on the Owner's behalf.
- **AC-32** Given the environment, when the agent providers are selected,
  then both agents use the demo provider unless `APP_MODE=live`; with
  `APP_MODE=live`, claude uses the Anthropic provider only if
  `ANTHROPIC_API_KEY` is set and codex uses the OpenAI provider only if
  `OPENAI_API_KEY` is set, otherwise that agent stays on demo. The live
  providers turn HTTP errors, timeouts and malformed replies (including a
  body that is not the provider's JSON shape, or text that is not a string)
  into `AgentError`. Their prompts put every untrusted part (task text,
  checklist items, the result, earlier verdict reasons) inside named tags and
  escape `<` and `>` inside that content, so content can't close a tag and
  pose as instructions (found by the security-reviewer agent, #48).

### 4.4 Resolved questions

All of these were decided in `docs/plans/workflow-state-machine.md` §7.

- Error semantics: **throw typed errors** (`InvalidTransitionError`,
  `ValidationError`), not a result type.
- The cap mark (AC-09) is **its own stored field**, `reachedCap`. It can't be
  worked out from `revisionRound === maxRevisions`, because a Reviewer
  approval at that round also leads to `awaiting_human`.
- The Owner **can** approve a task that reached the cap. AC-08 applies to any
  `awaiting_human` workflow.

## 5. Permissions (P3)

Every request is made by an **actor** (`Actor` in `src/domain/ports.ts`): the
signed-in user with their `userId`, `teamId` and `role` (owner, collaborator
or admin), taken from the session. The pure function
`authorize(actor, action, target)` in `src/domain/auth/` decides whether the
actor may do the action. `target` is the team the action is about and, for
task actions, the task's `ownerId`. It returns `true` or `false`; the app
layer turns `false` into `403 FORBIDDEN` (`docs/API.md`). The allowed roles
match the route table in `docs/API.md`.

Actions: `task:list`, `task:view`, `task:comment`, `template:list`,
`task:create`, `task:run_round`, `task:decide`, `member:list`, `member:add`,
`member:change_role`, `template:save`, `template:delete`.

### 5.1 Acceptance criteria

AC-15 … AC-20 are numbered before the role-rotation ACs (AC-21 … AC-26 in
§4.3), which were added later.

**Round 6 — permissions (P3, #34)**

- **AC-15** Given an actor of any role in the target's team, when they ask to
  list tasks, view a task, comment on a task (a comment may suggest a
  checklist item) or list templates, then `authorize` allows it.
- **AC-16** Given an actor in the target's team, when they ask to create a
  task (which includes choosing the agent roles), then `authorize` allows it
  for an owner or an admin and refuses it for a collaborator.
- **AC-17** Given an actor in the target's team, when they ask to run a round
  or to approve / reject a task, then `authorize` allows it only if the
  actor's `userId` equals the task's `ownerId`. A collaborator, an admin or
  another owner of the same team is refused, and so is any actor when the
  target has no `ownerId`.
- **AC-18** Given an actor in the target's team, when they ask to list, add or
  change the role of members, or to save or delete a template, then
  `authorize` allows it for an admin and refuses it for an owner or a
  collaborator.
- **AC-19** Given an actor whose `teamId` differs from the target's team, then
  `authorize` refuses every action, whatever the actor's role and even when
  the actor's `userId` equals the task's `ownerId`.

`authorize` is pure: it reads only its arguments and changes none of them.

**Round 7 — sign-in (P3, #34)**

Users sign in with GitHub through Auth.js (JWT session; the secrets
`AUTH_SECRET`, `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET` come only from
server env vars, never `NEXT_PUBLIC_*`). Every request passes through the
proxy (`src/proxy.ts`), which asks `routeAccess(pathname, signedIn)` in
`src/infra/auth/` what to do.

- **AC-20** Given a signed-in request, then `routeAccess` returns `allow` for
  any path. Given a signed-out request, then it returns `allow` for the
  public paths (the home page `/` and everything under `/api/auth/`, the
  Auth.js sign-in routes), `unauthorized` for any other path under `/api/`
  (the proxy answers `401 UNAUTHENTICATED`), and `redirect` for any other
  page (the proxy sends the user to sign-in and back). A path that only
  starts with the same letters is not public: `/api/authx` is refused and
  `/apix` is a page.

## 6. Tasks and membership (P3)

### 6.1 Acceptance criteria

**Round 8 — creating a task and joining the team (P3, #35)**

The app layer validates the form or request body with `createTaskRequest`
(`src/contracts/`), then calls `createTask(input, actor, deps)` in
`src/domain/tasks/`, which returns the new task for the caller to save.
`deps` gives the current time and a new id, so the function stays pure.

- **AC-33** Given an owner or an admin and a valid input, when `createTask`
  runs, then it returns a task with the id from `deps.newId()`, the actor's
  `teamId`, `ownerId` equal to the actor's `userId`, the given title and role
  mode, checklist items with ids `item-1`, `item-2`, … in input order, a
  `pending` workflow whose description, acceptance criteria (the checklist
  texts) and `maxRevisions` come from the input, no versions, no comments,
  and `createdAt` = `updatedAt` = `deps.now()`. The returned task is frozen
  and the input is unchanged.
- **AC-34** Given a collaborator, when `createTask` runs, then it throws
  `ForbiddenError` (from `src/domain/auth/`) with `action` set to
  `task:create`, and it does not call `deps.newId()`.
- **AC-35** Given a signed-in user who is not yet a member of the team, when
  they first open the app, then they join it with the role from
  `roleForNewMember(memberCount)`: `admin` when the team has no members yet,
  otherwise `collaborator` (least privilege; an admin can promote them, #37).
  A negative or non-integer count throws a `ValidationError` on `memberCount`.

**Round 9 — owner decision and comments (P3, #36)**

- **AC-36** Given a task in `awaiting_human` and its owner (the actor whose
  `userId` equals the task's `ownerId`, in the same team), when they approve,
  then `decideTask` returns the task in `completed`; when they reject with a
  reason, then it returns the task in `rejected` with that reason. In both
  cases `updatedAt` = `deps.now()` and the input task is unchanged. Any other
  actor gets `ForbiddenError` (`task:decide`); a blank reason or a task in
  another state fails as in AC-10 / AC-11.
- **AC-37** Given a member of the task's team, when they comment on an
  existing version, then `addComment` returns the task with one more comment
  (`id` from `deps.newId()`, `authorId` = actor's `userId`, the body, the
  optional suggested checklist item, `createdAt` = `deps.now()`), appended
  last, and `updatedAt` = `deps.now()`. An actor from another team gets
  `ForbiddenError` (`task:comment`); a `versionIndex` with no version fails
  with a `ValidationError` on `versionIndex`. The input task is unchanged.

**Round 10 — admin: members, roles and templates (P3, #37)**

Members are identified by their GitHub login in lower case (the session's
user id), so an admin can invite someone before their first sign-in; an
invited user keeps the invited role when they sign in (AC-35 applies only to
users who are not members yet). The functions are in `src/domain/team/`.

- **AC-38** Given an admin, when they invite a user with a login, a name and
  the role owner or collaborator, then `inviteMember` returns the member in
  the admin's team with the login trimmed and in lower case. When that user
  is already a member, it fails with a `ValidationError` on `userId`. A
  non-admin gets `ForbiddenError` (`member:add`).
- **AC-39** Given an admin and a member of their team, when they change the
  member's role, then `changeMemberRole` returns the member with the new
  role. An admin cannot change their own role (the team would lose its
  admin): `ValidationError` on `role`. A non-admin, or an admin of another
  team, gets `ForbiddenError` (`member:change_role`).
- **AC-40** Given an admin, when they save a template with a name and items,
  then `buildTemplate` returns a frozen template in the admin's team with the
  given id, the trimmed name and the trimmed, non-empty items in order. A
  non-admin gets `ForbiddenError` (`template:save`).

## 7. Task API routes (P3, #65)

The task routes in `docs/API.md` are thin: each one resolves the actor from
the session with `currentActor()`, then calls a handler in
`src/app/api/_lib/task-handlers.ts`. A handler gets the actor and its
dependencies (repositories, `now`, `newId`) as arguments and returns a status
and a JSON body, so it can be tested without Next.js. Errors use
`{ error: { code, message, field? } }` from `src/contracts/`. A request
changes nothing unless it returns a 2xx status.

### 7.1 Acceptance criteria

**Round 11 — task routes (P3, #65)**

These were first numbered AC-36 … AC-41, then AC-38 … AC-43 (in earlier
commits of this round), and renumbered because #36 uses AC-36 and AC-37 and
#37 uses AC-38 … AC-40.

- **AC-41** Given no signed-in actor, when any task handler runs, then it
  returns `401 UNAUTHENTICATED`. The handler checks this itself; it does not
  rely on the proxy.
- **AC-42** Given an actor, when they list tasks, then they get
  `200 { tasks }` with only their own team's tasks. When they get one task of
  their team, then they get `200 { task }`. A task of another team returns
  `403 FORBIDDEN` and is not returned; an unknown id returns
  `404 NOT_FOUND`.
- **AC-43** Given an owner or an admin and a body that passes
  `createTaskRequest`, when they create a task, then it is built with
  `createTask`, saved, and returned as `201 { task }`. A collaborator gets
  `403 FORBIDDEN` (checked before the body). A body that fails the schema
  returns `400 VALIDATION_ERROR` with the first failing `field`. In both
  cases nothing is saved.
- **AC-44** Given the task owner, when they run a round, then exactly one
  `runRound` step runs, the task is saved, and `200 { task }` is returned.
  An `AgentError` returns `502 AGENT_FAILED` and still saves the task (a
  writer failure is recorded as `WORKER_FAIL`, so the round can be retried).
  A task in a state with no agent step returns `409 INVALID_TRANSITION`.
  Anyone other than the task owner gets `403 FORBIDDEN`. (Built after
  `runRound`, #59, is merged.)
- **AC-45** Given the task owner and a task in `awaiting_human`, when they
  send an `ownerDecisionRequest`, then `approve` moves the task to
  `completed` and `reject` to `rejected` with the reason stored, the task is
  saved with `updatedAt` = `now()`, and `200 { task }` is returned. A body
  that fails the schema (for example a blank reason) returns
  `400 VALIDATION_ERROR`; a task in any other state returns
  `409 INVALID_TRANSITION`; anyone other than the task owner gets
  `403 FORBIDDEN`. None of these change the stored task.
- **AC-46** Given any member of the task's team and a body that passes
  `createCommentRequest`, when they comment, then a comment with a new id,
  the actor as `authorId`, the given `versionIndex`, `body` and
  `suggestedItem`, and `createdAt` = `now()` is appended, the task is saved,
  and `201 { task }` is returned. A `versionIndex` with no such version or a
  body that fails the schema returns `400 VALIDATION_ERROR`; an actor from
  another team gets `403 FORBIDDEN`. None of these change the stored task.

## 8. Test-only sign-in for E2E (P3, #38)

GitHub OAuth can't run in a headless browser, so the Playwright tests sign in
with an Auth.js Credentials provider that exists only when the gate below
allows it. The gate is a pure function of the environment,
`e2eLoginEnabled(env)` in `src/infra/auth/`, so it can't be turned on by a
request.

### 8.1 Acceptance criteria

**Round 12 — E2E sign-in gate (P3, #38)**

First numbered AC-44 and renumbered because the task routes (#65) use
AC-41 … AC-46.

- **AC-47** Given `E2E_TEST_LOGIN=1` and `APP_MODE` unset or `demo`, and the
  process is not on Vercel (`VERCEL` unset), then `e2eLoginEnabled` returns
  `true`. In every other case it returns `false`: `E2E_TEST_LOGIN` unset or
  any value other than `"1"`, `APP_MODE=live`, or `VERCEL` set (any value).
  So the test sign-in can never be on in a Vercel deploy or in live mode.
