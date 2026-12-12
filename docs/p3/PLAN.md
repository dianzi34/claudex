# P3 Work Split Plan (ClaudeX · 2 people · due 12/16)

> Based on: `P3_CONTEXT.md` (the approved proposal) and the professor's instructions/rubric. We do only what is required; no extra features.
> Xinyu Li (`dianzi34`), Bo Pang (`suprcp`).

## 0. Constraints to face first

- **Only 5 days left**: 12/11 (today) → 12/16. Sprint 1 = 12/11–12/13, Sprint 2 = 12/14–12/16. Each sprint is 3 days, so one standup per person per day meets the minimum of 3. The blog post, video and reflections can't wait until the last day: **write them in parallel starting on the first day of Sprint 2**.
- **No SDK/API tokens**: the app defaults to **demo mode** (prepared responses); the real Anthropic/OpenAI providers are enabled only when a user brings their own key. So CI and E2E always run in demo mode, at zero cost and with deterministic results. **We don't go for the Agent SDK bonus**; the Agents requirement is met with sub-agents in `.claude/agents/`.
- **AI calls run in Vercel serverless functions**: one request runs one round only (one writer call or one reviewer call), to avoid timeouts.
- **Commit rules** (already in CLAUDE.md): the human is the author, no `Co-Authored-By`, AI usage goes in the PR description; red commits touch only `tests/`, green commits touch only `src/`; evidence must be real, and anything missing is marked "TBD".

## 1. Scope: cut down to what we can ship (cut line)

| Priority                      | Content                                                                                                                                                                                                                                               | Requirement it meets         |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| **P0**                        | Sign-in (3 roles), create a task + checklist, writer/reviewer rotation (demo provider), per-item pass/fail, round limit, Owner approve/reject, version and feedback history, Collaborator read-only + comments, Admin invites members / assigns roles | 2+ roles, real use case, E2E |
| **P1**                        | Admin: shared checklist templates; Worker failure retry (AC-14 exists, wire it to the UI)                                                                                                                                                             |                              |
| **P2 (cut if time runs out)** | Real Anthropic/OpenAI providers; Admin's encrypted API key storage + monthly usage limit                                                                                                                                                              | Story 11 in the proposal     |
| **Not doing**                 | Running code in a sandbox, stats page, Stryker                                                                                                                                                                                                        |                              |

> If P0 still doesn't work by the evening of 12/14, P2 is removed from scope and the docs say so honestly.

## 2. Decoupling: the Day-0 contract (12/11, **drafted by Xinyu**, one small PR, **merged after Bo's review**)

After this, the two of us work together only through interfaces:

- `src/domain/ports.ts`: `TaskRepository`, `AgentProvider` (`write()` / `review()`, returning per-item results), `Actor { userId, teamId, role: owner|collaborator|admin }`.
- `src/contracts/` + `docs/API.md`: routes, zod schemas, error codes.
- `src/infra/fakes/`: in-memory `TaskRepository`; `DemoAgentProvider` (prepared responses). **Xinyu builds the UI/E2E against the fakes the whole time; Bo's Prisma implementation must pass the same contract tests.**
- `.env.example`: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GITHUB_ID/SECRET`, `ANTHROPIC_API_KEY` (optional), `OPENAI_API_KEY` (optional), `APP_MODE=demo`.
- `src/infra/container.ts`: the single switch point from fakes to real implementations.
- Small fixes on the side (same PR or right after): `.gitattributes` (`* text=auto eol=lf`); remove the outdated "HW4 / don't build UI·DB·AI" lines from CLAUDE.md (**the first CLAUDE.md evolution commit**); branch protection on `main` (1 review required).

**Only sync point**: on the evening of 12/13, at the end of Sprint 1, Xinyu switches the container to Bo's Prisma implementation. Everything else is async PR cross-review.

## 3. Work split

### Xinyu — app + UX + deployment

| Content                                                                                                                                                                       | Requirement     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Auth.js (GitHub, JWT session) + 3-role permission pure function `authorize(actor, action)` (**TDD #2**)                                                                       | App, TDD        |
| Pages: task list/create, task detail (version comparison + feedback + who wrote / who reviewed), Owner decision, Collaborator comments, Admin members and roles (+ templates) | App Quality     |
| Playwright E2E (demo mode: sign in → create task → two rounds → approve) + add the **Playwright MCP** to `.mcp.json` and keep usage evidence                                  | Testing, MCP    |
| **Hooks**: ① PreToolUse blocks a `git commit` containing `Co-Authored-By`; ② PostToolUse runs Prettier on edited files                                                        | Hooks           |
| Vercel project + environment variables + `deploy.yml` (**preview deploy + prod deploy on merge**)                                                                             | CI/CD, 2 stages |
| Gitleaks pre-commit (gate #1); **Definition of Done includes security acceptance criteria** (keys encrypted, never sent to the client) (gate #4)                              | Security        |
| README + Mermaid architecture diagram; video (app part)                                                                                                                       | Docs            |

### Bo — domain extension + data + pipeline + security

| Content                                                                                                                                                                                                                     | Requirement      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| **Role rotation logic** (new domain layer): writer/reviewer assignment, switching every round, **invariant: a version's reviewer ≠ its writer** (**TDD #3**, red/green commits) + **fast-check property tests (+3)**        | TDD, Bonus       |
| Prisma + Neon: users/teams/tasks/versions/feedback; `PrismaTaskRepository` passes the contract tests (integration tests)                                                                                                    | App, TDD         |
| `AgentProvider` adapters: demo (default), Anthropic and OpenAI skeletons; `runRound` use case driven by the state machine, one round per request                                                                            | App              |
| **Agent**: `.claude/agents/security-reviewer.md` (read-only) + evidence of use on one PR; doubles as the SAST/security sub-agent, gate #3                                                                                   | Agents, Security |
| `ci.yml`: lint (ESLint + Prettier) → `npx next typegen` + typecheck → unit/integration → Playwright E2E → `npm audit` (gate #2) → AI review (`claude-code-action`; without a token, use `claude -p` or mark the limitation) | CI/CD, 6 stages  |
| **Hook ③**: Stop → run `typecheck` + `test`                                                                                                                                                                                 | Hooks            |
| OWASP Top 10 section in CLAUDE.md (its own @import) (gate #5)                                                                                                                                                               | Security         |
| Blog post (lead writer); video (Claude Code workflow part)                                                                                                                                                                  | Docs             |
| P2 (if done): API key encryption module (pure function, TDD)                                                                                                                                                                | Security         |

### Shared

| Content                      | How                                                                                                                                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parallel work + worktrees    | Each person runs 2 worktrees/branches at the same time (Xinyu: `feat/auth-roles` ∥ `feat/ui-tasks`; Bo: `feat/role-rotation` ∥ `feat/prisma-repo`); keep a `git worktree list` screenshot |
| Writer/Reviewer + C.L.E.A.R. | Every PR is cross-reviewed: one person's session writes, the other reviews with `/review-pr` (fresh session) + human sign-off; the PR template requires AI disclosure                     |
| Skill usage evidence         | Each of us uses `/tdd-ac` and `/review-pr` at least once and keeps the log (the skills already meet v1 → v2)                                                                              |
| CLAUDE.md / memory           | Whoever changes the architecture updates the docs; a summary commit at the end of each sprint; use `/memory` during development and take screenshots                                      |
| Standups                     | One file each, `docs/p3/process/standups/xinyu.md` and `bo.md`, one entry per day                                                                                                         |
| Sprint docs                  | S1 planning: Xinyu / retro: Bo; S2 planning: Bo / retro: Xinyu                                                                                                                            |
| Reflections                  | 500 words each, about concrete Claude Code experiences                                                                                                                                    |

## 4. Timeline

| Date                | Xinyu                                                                                                                                             | Bo                                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **12/11 Fri**       | Draft and open the Day-0 contract PR; create issues (Section 5); PR template (C.L.E.A.R. + AI disclosure); set up Neon/Vercel/secrets (Section 8) | Review and merge the contract PR; **before it merges, do the work that doesn't depend on it**: `role-rotation` (pure domain) and a first `ci.yml` (lint/typecheck/test) |
| **12/12 Sat**       | `authorize` TDD; UI shell (fakes) + Vercel link                                                                                                   | Role rotation TDD + fast-check; Prisma schema                                                                                                                           |
| **12/13 Sun**       | Hooks ①②; gitleaks; detail page; end of Sprint 1 (retro written by Bo)                                                                            | `PrismaTaskRepository`; Stop hook; switch the container                                                                                                                 |
| **12/14 Mon**       | **S2 planning (written by Bo)**; Admin page; E2E + Playwright MCP                                                                                 | `runRound` + demo provider; security-reviewer agent; audit                                                                                                              |
| **12/15 Tue**       | `deploy.yml` prod; README; record video; reflection                                                                                               | AI review job; raise coverage to ≥ 70%; publish blog post                                                                                                               |
| **12/16 Wed (due)** | **S2 retro (written by Xinyu)**; check that all CI is green; fill in SUBMISSION.md; Showcase form                                                 | Same as Xinyu; reflection                                                                                                                                               |

> No new features on 12/16; only checking and submitting.

## 5. Issue list (one issue = one branch = one PR; acceptance criteria written as testable items)

Xinyu: `auth-roles`, `ui-task-list-create`, `ui-task-detail`, `ui-admin`, `e2e-demo-flow`, `hooks-commit-format`, `deploy-vercel`, `gitleaks-dod`, `readme-mermaid`
Bo: `role-rotation`, `prisma-repo`, `run-round-demo`, `ci-pipeline`, `hook-stop`, `agent-security-reviewer`, `owasp-claude-md`, `blog`
Shared: `day0-contracts`, `pr-template`

## 6. Definition of finished

Every row in `docs/p3/SUBMISSION.md` is ✅ with a link; all eight CI stages are green on `main`; the public URL runs the full flow in demo mode; both partners have roughly balanced commit and review counts.

## 7. Risks

- Building the whole full-stack app + pipeline + deliverables in 5 days: **the biggest risk is time**. Stick to the cut line; P2 is not done by default.
- The AI review job needs `ANTHROPIC_API_KEY`. Without a token, describe it honestly as "configured, limited by the missing key"; never fake a run.
- Sprints are only 3 days long, so standups and retros must be written on the day, not filled in later.

## 8. Accounts and secrets (who creates them, how they are shared)

| Item                                         | Created by                        | How it's shared / rules                                                                                                                  |
| -------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Neon project (PostgreSQL)                    | Xinyu (12/11)                     | One Neon branch per person; connection strings are **sent privately** (never in the repo or a PR) and go into each person's `.env.local` |
| Vercel project + environment variables       | Xinyu                             | Deploys need both teammates' confirmation (CLAUDE.md rule); Bo only needs view access                                                    |
| GitHub Actions secrets (`DATABASE_URL` etc.) | Xinyu (repo owner)                | Bo says in the PR which secrets are needed; Xinyu adds them                                                                              |
| `GITHUB_PAT` (GitHub MCP)                    | Each person                       | An environment variable on each person's own machine, per `docs/hw5/MCP_SETUP_MACOS.md` or `MCP_SETUP.md`                                |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`       | Not created if we don't have them | The professor said there are no SDK tokens; the app defaults to `APP_MODE=demo`                                                          |

**AI review decision**: write the `claude-code-action` job in `ci.yml` with the condition `secrets.ANTHROPIC_API_KEY != ''`. Without a key the job is skipped, and SUBMISSION.md honestly says "configured, not run because there is no key". If we get a key before 12/14, add one real run and link it. Don't fake it any other way.

## 9. Bo's first day (12/11) — no need to wait for anyone

1. Pull the `docs/p3-plan` branch and read this file, `CONTEXT.md` and `CLAUDE.md`.
2. Open the `feat/role-rotation` branch and do red → green with `/tdd-ac` for the ACs in Section 10 (pure domain, in `src/domain/roles/`, no dependencies, doesn't need the contract). First step: add the ACs from Section 10 to `docs/PRD.md` in a docs commit, then write the red commit.
3. In a separate worktree, start `ci-pipeline`: first add three jobs, lint / `npx next typegen` + typecheck / test.
4. Review Xinyu's Day-0 contract PR with `/review-pr`.
5. Write the day's first standup: `docs/p3/process/standups/bo.md`.

## 10. Draft role rotation ACs (Bo may change them in the PR, with the reason explained)

Lives in `src/domain/roles/`; continues the PRD's AC numbering (currently up to AC-14, so it starts at AC-15). `AgentId = "claude" | "codex"`.

```ts
type RoleMode =
  | { kind: "fixed"; writer: AgentId; reviewer: AgentId }
  | { kind: "alternate"; first: AgentId }; // first = the writer in round 0
assignRoles(mode: RoleMode, round: number): { writer: AgentId; reviewer: AgentId }
```

`round` is the version index: 0 = the first version, 1 = the first revision, and so on (aligned with `revisionRound`).

- **AC-15** Given `fixed` mode with different `writer` and `reviewer`, any valid `round` returns the configured pair.
- **AC-16** Given `fixed` mode with `writer === reviewer`, when `assignRoles` is called, it throws `ValidationError` (`field: "reviewer"`).
- **AC-17** Given `alternate` with `first = "claude"`, in round 0 the writer is claude and the reviewer is codex; round 1 swaps them (codex writes, claude reviews); round 2 returns to the round 0 assignment. The same holds for `first = "codex"`.
- **AC-18** (property, with fast-check) For any valid mode and any `round` ∈ [0, 1000], `writer !== reviewer`.
- **AC-19** Given a `round` that is negative, fractional, `NaN` or `Infinity`, it throws `ValidationError` (`field: "round"`).
- **AC-20** Given a version with a recorded writer, when another agent is about to review it: if that agent is the writer, `assertNotSelfReview(version, reviewer)` throws `ValidationError`; otherwise it returns nothing and leaves its input unchanged.

Constraints: pure functions, immutable, never throw a raw `Error` (reuse the types in `src/domain/workflow/errors.ts`); tests go in `tests/unit/roles/`, with names starting with the AC id.
