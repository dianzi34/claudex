# P3 Context Handoff — ClaudeX

Handoff for Claude Code on Xinyu's new computer. Written 2026-12-11 from the
earlier planning chats and the state of `github.com/dianzi34/claudex` at
commit `ba568b6` (PR #30, 2026-12-07). Nothing for P3 has been built yet.

## 1. People, repo, accounts

- Team: Xinyu Li (GitHub `dianzi34`) and Bo Pang (GitHub `suprcp`).
- Repo: https://github.com/dianzi34/claudex .
- Xinyu commits and pushes as `dianzi34` (check `git config user.name` / `user.email`).
- Commits: concise conventional English messages; author is the human, never
  Claude; no `Co-Authored-By` trailers (`.claude/settings.json` already sets
  `attribution.commit` and `attribution.pr` to empty). Record AI usage in the
  PR description instead.

## 2. Deadline and status

- Project 3 is due **Dec 16, 2026** (finals week Dec 14–20). 200 points, 19%
  of the final grade.
- The proposal below was **approved** by the professor on #projects.
- The professor said: "We don't have SDK tokens." The school provides no
  Agent SDK / API tokens. This is why the app defaults to demo mode and
  teams bring their own keys.

## 3. Approved proposal (as posted)

**Project 3 Proposal: ClaudeX — Claude and Codex Check Each Other's Work**

Team: Xinyu Li, Bo Pang

**Problem**
Many students and developers already use two AIs on one task, whether it's a
README or a function. They ask Codex or ChatGPT for a draft or some code,
paste it into Claude to check it against their requirements, copy the feedback
back, and repeat. That means jumping between two browser tabs, copying and
pasting by hand, and keeping the checklist in their heads, with no clear point
to stop. A single AI doesn't fix this, because an AI checking its own work
tends to go easy on itself and misses the same things it missed while writing.
A different AI that sees only the result and the checklist catches more. The
checking is valuable; the copying back and forth is the waste. On a team, it
is also hard to share good checklists or see what teammates' AI work looked
like.

**Target users**
Students and small teams who use AI to write docs or code that must meet a
checklist (READMEs, PR descriptions, functions, components, API endpoints, SQL
queries, test cases). ClaudeX focuses on small, self-contained tasks. Larger
multi-file projects that need code to run are a future direction.

**Idea**
ClaudeX is a web application that does this relay for the user. The user
describes a task and writes a checklist, such as "under 300 words" or "handles
empty input and includes tests". Two AI agents, Claude and Codex (through the
OpenAI API), work on it together. Neither has a fixed role. The owner can
choose which one writes and which one reviews, or let them switch every round,
so Codex revises after Claude's review and Claude revises after Codex's. The
reviewer checks each checklist item, explains what passed and what failed, and
sends the work back for revision. After a set number of rounds the loop stops
and a human makes the final decision. One rule always holds: a version is
never reviewed by the agent that wrote it. Every version and every piece of
feedback is saved.
The core rules of this loop were already built test-first in HW4 and HW5 (158
tests). The AI is a replaceable module. By default the app runs in demo mode
with prepared responses, so the full loop works without an API key. A team can
add its own API keys to use the real models.
Roles:

- Owner: creates tasks, chooses how the agents work together, and makes the
  final decision.
- Collaborator: follows a task, comments and suggests checklist items, but
  can't approve.
- Admin: manages the team workspace, members, shared checklist templates, API
  keys and the usage limit.

**Proposed user stories**

1. As an owner, I want to create a task with a description, a checklist and a
   limit on revision rounds, so that the agents know exactly what "done" means.
2. As an owner, I want to choose which agent writes and which reviews, or let
   Claude and Codex switch roles every round, so that each agent checks the
   other's work and no agent ever reviews its own.
3. As an owner, I want the reviewing agent to mark each checklist item pass or
   fail with a reason, and send failed work back for revision automatically,
   so that I don't copy and paste between two AI tools.
4. As an owner, I want the task to come back to me when the round limit is
   reached, and approve or reject it with a reason, so that the loop never
   runs forever and nothing is done without a human decision.
5. As an owner, I want to compare each version with the feedback that led to
   it, and see which agent wrote and reviewed it, so that I can see what each
   revision fixed.
6. As an owner, I want to retry when an agent fails, so that a timeout doesn't
   lose my task.
7. As a collaborator, I want to view a task's versions and feedback, so that I
   can follow the progress without asking the owner.
8. As a collaborator, I want to comment on a version and suggest a checklist
   item, so that the owner can add requirements I noticed, without me being
   able to approve the work.
9. As an admin, I want to invite members to a team workspace and assign them
   as owner or collaborator, so that each person only has the access they
   need.
10. As an admin, I want to create shared checklist templates (for example "PR
    description" or "API endpoint"), so that the team starts from the same
    standards.
11. As an admin, I want to add the team's own Anthropic and OpenAI API keys and
    set a monthly usage limit, so that the team can use both agents without
    unexpected costs.

**AI feature**
Claude and Codex (through the OpenAI API) are two agents behind one AI
interface, and either one can be the writer or the reviewer. In demo mode they
return prepared responses; with the team's own keys they call the real models.
The reviewer returns one verdict per checklist item, and it can only read the
work, not change it. Both agents act only through the app's tested workflow
rules. Neither can skip the review, go past the round limit, review its own
version, exceed the usage limit, or approve on behalf of a human. During
development we also use Claude Code sub-agents, such as a security reviewer.

**Planned tech stack**
Next.js, TypeScript, Tailwind CSS, PostgreSQL (Neon), Prisma, Auth.js (owner,
collaborator and admin roles), Anthropic API and OpenAI API (optional, bring
your own keys), Vitest, fast-check, Stryker, Playwright, GitHub Actions, and
Vercel.

**Out of scope**
Running the code the agents write (the reviewer reads code but doesn't execute
it), connecting to users' own repositories, providing AI credits or payments,
and native mobile applications. Stretch goals: running code in a sandbox so
the reviewer can check test results, and a stats page showing which checklist
items fail most often.

## 4. Design decisions made while writing the proposal

- "Claude" and "Codex" in the app mean the **Anthropic API** and the
  **OpenAI API**, not the Claude Code / Codex CLIs. The CLIs run on a local
  machine and cannot be embedded in a Vercel deployment.
- Role switching lives in a layer above the state machine. The state machine
  only knows Worker and Reviewer; which model fills each role per round is
  new logic. Invariant: the reviewer of a version is never its writer. This is
  a good new TDD AC and a good fast-check property.
- Demo mode returns prepared responses. Besides working without keys, it gives
  deterministic results for Playwright E2E tests.
- Team API keys are sensitive: encrypt them before storing, never send them to
  the client. Put this in the Definition of Done as a security acceptance
  criterion.
- The Agent SDK is not used in the app (no tokens), so the +4 bonus for "Agent
  SDK feature in app" is unlikely. The P3 Agents requirement is met instead
  with Claude Code sub-agents in `.claude/agents/` (for example a
  security-reviewer, which also counts as a security gate).
- Known risk: long AI calls in Vercel serverless functions can hit time
  limits. Keep each agent call short, one round per request.

## 5. What already exists in the repo (HW4 + HW5)

- `CLAUDE.md` with `@imports` of `docs/PRD.md`, `docs/plans/workflow-state-machine.md`,
  `docs/ARCHITECTURE.md`, `docs/TESTING.md`. Its project description still
  says "HW4 feature" and "Don't build AI provider calls, persistence or UI for
  HW4"; those lines need updating for P3.
- `src/domain/workflow/`: a pure, immutable TypeScript state machine.
  States: `pending → generating → in_review → revising → awaiting_human →
completed | rejected`. Events: `START_GENERATION`, `SUBMIT_RESULT`,
  `REVIEW_APPROVE`, `REVIEW_REJECT`, `OWNER_APPROVE`, `OWNER_REJECT`,
  `WORKER_FAIL`. Typed errors `InvalidTransitionError` and `ValidationError`.
  Fields include `revisionRound`, `maxRevisions` (default 3), `reachedCap`,
  `latestResult`, `reviewFeedback`, `rejectionReason`, `history`
  (`{from,to,eventType}`), `workerFailures`, `lastWorkerError`.
- `docs/PRD.md`: AC-01 … AC-14. P1 items still open: result versions, retry
  cap, real-time collaborators, sending a task back for another revision.
- `tests/unit/workflow/`: 158 Vitest tests, 100% coverage of `src/**/*.ts`,
  strict red → green commit history by both partners.
- Skills: `.claude/skills/tdd-ac/` (Xinyu, v1 → v2 with CHANGELOG) and
  `.claude/skills/review-pr/` (Bo, v1 → v2, C.L.E.A.R. review with human
  sign-off). Both satisfy "2 skills, one iterated v1 → v2".
- MCP: GitHub MCP server in `.mcp.json` (remote, token from `GITHUB_PAT`
  env var, never committed). Setup guides: `docs/hw5/MCP_SETUP.md`
  (Windows) and `docs/hw5/MCP_SETUP_MACOS.md`.
- `.claude/settings.json`: permission allow/ask/deny lists, attribution off.
  **No hooks yet.**
- Not built: `src/infra/`, database, auth, UI, deployment, CI, hooks,
  sub-agents, E2E tests.
- Stack in the repo: Next.js 16 (App Router, `cacheComponents`), React 19,
  TypeScript strict, Tailwind v4, Vitest 5, ESLint 9, Prettier 3, Node 24.

## 6. Ideas the HW5 retrospectives already listed for P3

- Hooks: `PreToolUse` on `git commit` blocking `Co-Authored-By`; a check that
  `test(...)` red commits only touch `tests/` and `feat(...)` green commits
  only touch `src/`; `PreToolUse` on GitHub write tools requiring an approved
  draft; `PostToolUse` Prettier on edited files.
- A read-only reviewer sub-agent running `/review-pr` in a fresh context.
- Branch protection on `main` requiring one approving review.
- `.gitattributes` with `* text=auto eol=lf` (CRLF broke `format:check` on
  Windows).
- `/review-pr` v3 with CI status; CI needs `npx next typegen` before
  `tsc --noEmit`.

## 7. P3 requirements checklist (from the assignment)

Status: [x] done before P3, [ ] still to do.

Application

- [ ] Deployed on Vercel with a public URL; real problem; 2+ roles (3 planned)
- [ ] Next.js full stack + PostgreSQL + auth (Auth.js)

CLAUDE.md & memory

- [x] CLAUDE.md with @imports
- [ ] Evolution visible in git history during P3; auto-memory usage evidence
- [ ] Conventions, architecture decisions, testing strategy kept current

Skills (min 2) — [x] two skills, [x] one iterated v1 → v2, [ ] team usage evidence in P3

Hooks (min 2) in `.claude/settings.json`

- [ ] at least one PreToolUse or PostToolUse hook
- [ ] at least one quality-enforcement hook (e.g. Stop hook that runs tests)

MCP (min 1) — [x] GitHub MCP in `.mcp.json`, [ ] usage evidence during P3

Agents (min 1) — [ ] sub-agent in `.claude/agents/` with evidence

Parallel development — [ ] worktrees, 2+ features in parallel visible in branches

Writer/Reviewer + C.L.E.A.R.

- [ ] 2+ PRs where one agent writes and another reviews
- [ ] C.L.E.A.R. in PR comments; AI disclosure (% AI, tool, human review) in PRs

TDD

- [x] state machine (counts as one feature)
- [ ] red → green for at least 2 more P3 features
- [ ] unit + integration tests, 1+ Playwright E2E, 70%+ coverage

CI/CD (GitHub Actions), all green

- [ ] lint (ESLint + Prettier), typecheck, unit/integration tests, E2E,
      npm audit, AI PR review (claude-code-action or `claude -p`),
      Vercel preview deploy, production deploy on merge to main

Security (min 4 gates)

- [ ] Gitleaks (or similar) pre-commit secrets detection
- [ ] npm audit in CI
- [ ] SAST tool or security sub-agent
- [ ] security acceptance criteria in Definition of Done
- [ ] OWASP Top 10 awareness in CLAUDE.md

Pair process

- [ ] 2+ sprints, each with planning + retrospective
- [ ] GitHub issues with testable acceptance criteria; branch per issue; PR reviews
- [ ] 3+ async standups per sprint per partner (real, not filled in)

Deliverables

- [ ] README with a Mermaid architecture diagram (README is still create-next-app boilerplate)
- [ ] Blog post (Medium / dev.to), pair effort
- [ ] 5–10 min video (app + Claude Code workflow)
- [ ] 500-word individual reflection each
- [ ] Showcase Google Form

Bonus: fast-check (+3), Stryker (+3), Agent SDK in app (+4, unlikely).

Grade note: individual grades can move ±10% based on contribution balance in
commits and PR reviews, so both partners need real commits and reviews.

## 8. Team rules already in CLAUDE.md (keep following)

- One issue → one branch → one PR; never push directly to `main`.
- Red commit (tests only) before green commit (implementation); never rewrite
  history to fake red → green.
- Evidence (logs, standups, screenshots) must be real; mark gaps as "TBD".
  Redact keys and local paths.
- Force-push, history rewrites and deploys need both teammates' confirmation.
- No secrets in code or `NEXT_PUBLIC_` vars; `.env.local` is never committed.
