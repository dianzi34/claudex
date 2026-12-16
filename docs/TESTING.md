# ClaudeX — Testing Strategy

Applies to all domain code: the workflow state machine
(`src/domain/workflow/`, PRD §4, AC-01 … AC-14 in §4.3), role rotation
(`src/domain/roles/`, AC-21 … AC-26, also in §4.3), agent rounds
(`src/domain/rounds/` and `src/infra/agents/`, AC-27 … AC-32, also in §4.3), the permission check
(`src/domain/auth/`, PRD Section 5, AC-15 … AC-19 in §5.1) and task
creation and membership (`src/domain/tasks/`, `src/domain/auth/`, PRD Section
6, AC-33 … AC-35), plus the task API handlers (`src/app/api/_lib/`, PRD
Section 7, AC-41 … AC-46).

## 1. TDD cycle

Strict TDD, **one acceptance criterion per red → green → refactor cycle**.

1. **Red** — write the test(s) for one AC. Run them and confirm they fail for
   the expected reason (missing behaviour, not a typo or broken import).
   Commit the test file **on its own**, before any implementation.
2. **Green** — write the smallest implementation that makes the test pass.
   All existing tests must stay green. Commit.
3. **Refactor** (optional) — improve names, structure or duplication with no
   behaviour change; tests stay green. Commit separately.

Never squash, reorder or rewrite commits to manufacture the red → green
history. If a cycle went wrong, fix it forward with a new commit.

## 2. Commit messages

```
test(workflow): AC-xx red — <behaviour under test>
feat(workflow): AC-xx green — <what was implemented>
refactor(workflow): <what changed, no behaviour change>
```

Examples:

```
test(workflow): AC-03 red — start generation moves pending to generating
feat(workflow): AC-03 green — handle START_GENERATION in pending
refactor(workflow): extract transition table into its own module
```

No AI attribution trailers in commits (see `CLAUDE.md`).

## 3. Where tests live and how they are named

- Tests live under `tests/unit/`, in a folder that mirrors the source folder
  below `src/domain/`: `src/domain/workflow/` → `tests/unit/workflow/`,
  `src/domain/roles/` → `tests/unit/roles/`, `src/domain/rounds/` →
  `tests/unit/rounds/`, `src/domain/auth/` → `tests/unit/auth/`.
- Inside that folder, test files are split by behaviour, not one test file
  per source file. Each file covers one group of ACs from a single TDD round.
  For the workflow (plan §6) the files are `create-workflow.test.ts`,
  `generation.test.ts`, `review.test.ts`, `owner-approval.test.ts`,
  `revision-cap.test.ts`, `owner-rejection.test.ts`,
  `invalid-transitions.test.ts`, `transition-history.test.ts` and
  `worker-failure.test.ts`. Permissions (AC-15 … AC-19) are in
  `tests/unit/auth/authorize.test.ts`, one `describe` per AC, with helpers in
  `tests/unit/auth/fixtures.ts`. Task creation (AC-33, AC-34) is in
  `tests/unit/tasks/create-task.test.ts`, the owner decision (AC-36) in
  `decide-task.test.ts`, comments (AC-37) in `add-comment.test.ts`, membership (AC-35) in
  `tests/unit/auth/membership.test.ts`, and app-layer helpers (form parsing,
  `resolveActor`) in `tests/unit/app/` and `tests/unit/infra/`. Agent rounds are
  in `tests/unit/rounds/`: the writer step (AC-27) in `writer-step.test.ts`,
  the reviewer step (AC-28) in `reviewer-step.test.ts`, a demo run (AC-29) in
  `demo-run.test.ts`, agent errors (AC-30) in `agent-failure.test.ts` and the
  limits (AC-31) in `limits.test.ts`; the demo/live provider choice (AC-32) is
  in `tests/unit/infra/agent-providers.test.ts`.
  The task API handlers (AC-41 … AC-46) are in
  `tests/unit/app/api/task-handlers.test.ts`, with helpers in
  `tests/unit/app/api/fixtures.ts`; the route files only wire the session
  and the container to them.
- Shared helpers (`validInput()`, `workflowIn(state, opts)`) live in
  `tests/unit/workflow/fixtures.ts`. It isn't a `*.test.ts` file, so Vitest
  doesn't run it as a test.
- Files end in `.test.ts` (Vitest only collects `tests/**/*.test.ts`;
  `.test.tsx` is not picked up).
- Import source through the alias and the public index only:
  `import { … } from "@/domain/workflow"`.
- Group tests by AC and start every test name with the AC id, so
  `npx vitest run -t "AC-06"` selects exactly that criterion:

```ts
describe("AC-06 reviewer rejects below the cap", () => {
  it("AC-06 moves in_review to revising", () => { … });
  it("AC-06 increments revisionRound by 1", () => { … });
  it("AC-06 stores the reviewer feedback", () => { … });
});
```

## 4. What to assert

- **Behaviour, not implementation.** Assert on the returned workflow value
  (state, `revisionRound`, latest result, feedback, `history`) or on the
  error — never on private helpers or the shape of the transition table.
- **Edge cases from the AC.** Boundaries are explicit tests, e.g.
  `revisionRound` one below vs. equal to `maxRevisions` (AC-06 / AC-09);
  cap values `0`, negative and fractional (AC-02); empty and whitespace-only
  feedback (AC-12); every event in `completed` and `rejected` (AC-11 — use
  `it.each` over state × event); `history` unchanged after a failed
  transition (AC-13).
- **Whole-value assertions.** A test that checks `toEqual({ ...workflow, … })`
  must list every field the transition changes, including the `history`
  entry it appends. When a new AC adds a field, update those tests in the
  new AC's red commit, never in a green commit.
- **Errors.** Errors are thrown as typed errors (`InvalidTransitionError` /
  `ValidationError`, see plan §3). Assert the error class, for example
  `toThrow(InvalidTransitionError)`, not just "it failed".
- **Immutability (ARCHITECTURE D2).** A successful transition returns a new
  value and leaves its input untouched; a failed transition leaves the input
  exactly as it was. Snapshot the input with `structuredClone` before the
  call and compare afterwards:

```ts
const workflow = workflowIn("pending"); // from fixtures.ts
const before = structuredClone(workflow);
expect(() => transition(workflow, { type: "OWNER_APPROVE" })).toThrow(
  InvalidTransitionError,
);
expect(workflow).toEqual(before);
```

- **Properties.** An invariant that must hold for every input (AC-24:
  the writer never reviews its own work) is checked with `fast-check`
  (dev dependency) in `tests/unit/roles/role-properties.test.ts`, with
  bounded inputs.
- **Determinism.** Domain tests use no timers, network, randomness or
  `Date.now()`; any time value is passed in as an argument.

## 5. Integration tests (PostgreSQL)

`tests/integration/prisma-repositories.test.ts` runs the shared contract
suites in `tests/contract/` against PostgreSQL through Prisma. It is skipped
unless `TEST_DATABASE_URL` is set, and it empties every table before each
test, so use a throwaway database, never Neon:

```bash
docker run -d --name claudex-pg -e POSTGRES_USER=dev -e POSTGRES_PASSWORD=dev \
  -e POSTGRES_DB=claudex_test -p 127.0.0.1:54329:5432 postgres:16-alpine
export TEST_DATABASE_URL=postgresql://dev:dev@127.0.0.1:54329/claudex_test
DATABASE_URL=$TEST_DATABASE_URL npm run db:migrate   # apply prisma/migrations
npx vitest run tests/integration
```

CI starts the same kind of database as a service container, so these tests
always run there and count towards the 70% coverage gate.

## 6. Commands

```bash
npm test                                          # all tests once
npm run test:watch                                # watch mode while in a cycle
npx vitest run tests/unit/workflow/review.test.ts       # single file
npx vitest run -t "AC-06"                         # single AC / test by name
npm run test:coverage                             # v8 coverage (text + coverage/ html)
npx playwright test                               # E2E, see below
```

**E2E (#38).** Playwright specs live in `tests/e2e/*.spec.ts`, so Vitest
doesn't collect them. `playwright.config.ts` builds the app and starts it on
port 3100 with `APP_MODE=demo` and `E2E_TEST_LOGIN=1`, which adds a
test-only Credentials sign-in ("E2E test login", any lowercase username).
That sign-in exists only when `e2eLoginEnabled` allows it (PRD AC-47): never
on Vercel and never in live mode. Run `npx playwright install chromium` once
first. CI runs the same command in job 5.

Before opening a PR: `npm run lint`, `npm run typecheck`,
`npm run format:check`, `npm test`.
