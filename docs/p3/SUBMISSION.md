# Project 3 Submission — ClaudeX

> Section order follows the Project 3 instruction exactly. Every row needs a real link or path;
> write `TBD` for anything not done yet — never fill in evidence that does not exist.
> Owner column: **Xinyu** = Xinyu Li, **Bo** = Bo Pang, **Both** = both.

|                         |                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| Project name            | ClaudeX                                                                                  |
| Team                    | Xinyu Li (GitHub: `dianzi34`) · Bo Pang (GitHub: `suprcp`)                               |
| Repository              | https://github.com/dianzi34/claudex                                                      |
| Production URL (Vercel) | https://claudex-pi.vercel.app (production deploys from `main` through `deploy.yml`, #73) |
| Blog post               | `TODO`                                                                                   |
| Demo video (5–10 min)   | `TODO`                                                                                   |

---

## 1. Objective

ClaudeX: Claude and Codex (Anthropic API + OpenAI API) check each other's work against a user-written checklist; a human gives the final decision. One paragraph on the problem (manual copy-paste between two AIs, no stopping point, no shared checklists), target users, and why it is portfolio-worthy.

Working with two AI assistants today means copying text between them by hand: one writes, the other critiques, and nothing decides when to stop or what "good" means. ClaudeX turns that into a predictable loop. An Owner writes a task and a checklist; one agent (Claude or Codex) writes a version, the other reviews it item by item, revisions are capped by a state machine, and the Owner gives the final approve / reject. Admins manage members, roles and shared checklist templates; Collaborators can follow and comment. Target users are small teams who already use both assistants for writing or code and want a repeatable, auditable review step. It is portfolio-worthy because the core is a fully tested pure domain (state machine, permissions, role rotation) behind ports, with a real full-stack app, CI/CD and security gates around it. The deployed app runs in demo mode (prepared agent responses), so it works without API keys.

## 2. Approval Requirement

| Item                                                                           | Evidence                                                | Status |
| ------------------------------------------------------------------------------ | ------------------------------------------------------- | ------ |
| Project idea approved by professor on Slack #projects ≥ 1 week before deadline | Proposal text + approval screenshot / permalink: `TODO` | TBD    |
| Date posted / date approved                                                    | `TODO`                                                  | TBD    |

## 3. Functional Requirements

| Requirement                                         | Evidence                                                                                                                                                                                                 | Owner | Status |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ |
| Production-ready application solving a real problem | `TODO` (README link)                                                                                                                                                                                     | Both  | TBD    |
| 2+ user roles or distinct feature areas             | Owner / Collaborator / Admin: `authorize()` in `src/domain/auth/authorize.ts` (AC-15 … AC-19, #53); owner-only decide on `/tasks/[id]` (#64); admin-only `/admin` for members, roles and templates (#69) | Xinyu | ✅     |
| Real-world use case (new idea)                      | `TODO` (approval message addresses this)                                                                                                                                                                 | Both  | TBD    |
| Portfolio/interview-worthy quality                  | `TODO` (screenshots)                                                                                                                                                                                     | Xinyu | TBD    |
| Deployed and accessible via public URL              | https://claudex-pi.vercel.app; full demo flow on production TBD (needs #59 and the container switch)                                                                                                     | Xinyu | 🟡     |

## 4. Technical Requirements

### 4.1 Architecture

| Requirement                             | Choice                     | Evidence                                                                                                                                                                                                                                                              | Owner | Status          |
| --------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------- |
| Next.js full-stack (App Router)         | Next.js 16                 | `src/app/` (`/tasks`, `/tasks/[id]`, `/admin`; #63, #64, #69)                                                                                                                                                                                                         | Xinyu | ✅              |
| Database                                | PostgreSQL (Neon) + Prisma | `prisma/schema.prisma`, `prisma/migrations/`, `src/infra/prisma/`: [PR #58](https://github.com/dianzi34/claudex/pull/58) — both repositories pass the shared contract suites (`tests/contract/`) against PostgreSQL in CI job 3; Neon is set up through Vercel in #40 | Bo    | In review (#58) |
| Authentication                          | Auth.js (GitHub)           | `src/auth.ts`, `src/proxy.ts`: GitHub sign-in with Auth.js, JWT session, route rule AC-20 ([#53](https://github.com/dianzi34/claudex/pull/53))                                                                                                                        | Xinyu | ✅              |
| Deployed on Vercel with preview deploys | Vercel                     | `.github/workflows/deploy.yml` ([#73](https://github.com/dianzi34/claudex/pull/73)): [preview deploy run](https://github.com/dianzi34/claudex/actions/runs/49713229817), URL posted on the PR                                                                         | Xinyu | ✅ preview      |

Architecture diagram (Mermaid, also in README):

```mermaid
flowchart LR
  TODO[Replace with: Browser → Next.js app → domain → ports → Postgres / Demo, Anthropic, OpenAI providers]
```

### 4.2 Claude Code Mastery

#### 4.2.1 CLAUDE.md & Memory (W10)

| Requirement                                                      | Evidence                                                                                                                                                                                                      | Owner | Status           |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ---------------- |
| Comprehensive CLAUDE.md with @imports                            | `CLAUDE.md` + imported files list                                                                                                                                                                             | Both  | TBD              |
| Auto-memory usage for persistent project context                 | [`/memory` screenshot](evidence/memory/memory-command-2026-12-15.png): auto-memory on, CLAUDE.md with 5 `@`-imports; recalled project rules across sessions (e.g. no AI trailers, TBD over invented evidence) | Both  | ✅ Xinyu; Bo TBD |
| CLAUDE.md evolution visible in git history                       | `git log --follow CLAUDE.md` output; list the commits that changed it and why                                                                                                                                 | Both  | TBD              |
| Conventions, architecture decisions, testing strategy documented | Section links in CLAUDE.md / `docs/ARCHITECTURE.md` / `docs/TESTING.md`                                                                                                                                       | Both  | TBD              |

#### 4.2.2 Custom Skills (W12) — min 2

| Skill        | Path                        | Purpose                                                                                                 | Used by   | Usage evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Status |
| ------------ | --------------------------- | ------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| `/tdd-ac`    | `.claude/skills/tdd-ac/`    |                                                                                                         | Xinyu, Bo | Bo: [PR #54](https://github.com/dianzi34/claudex/pull/54) (AC-21 … AC-26, red → green per AC, Writer line names `/tdd-ac`); Xinyu: [PR #53](https://github.com/dianzi34/claudex/pull/53) (AC-15 … AC-20, Writer line names `/tdd-ac`), [#63](https://github.com/dianzi34/claudex/pull/63), [#64](https://github.com/dianzi34/claudex/pull/64)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | ✅     |
| `/review-pr` | `.claude/skills/review-pr/` | C.L.E.A.R. review draft that re-runs every red/green commit read-only; posted only after human approval | Xinyu, Bo | Bo: HW5 runs [`hw5-skill-v1-pr27.txt`](../hw5/evidence/bo/hw5-skill-v1-pr27.txt), [`hw5-skill-v2-pr28.txt`](../hw5/evidence/bo/hw5-skill-v2-pr28.txt); P3 reviews on [#63](https://github.com/dianzi34/claudex/pull/63#issuecomment-7754952724), [#64](https://github.com/dianzi34/claudex/pull/64#issuecomment-7756502639), [#67](https://github.com/dianzi34/claudex/pull/67#issuecomment-7756530643), [#69](https://github.com/dianzi34/claudex/pull/69#issuecomment-7756753634); Xinyu (v2, one reviewer sub-agent per PR): [#54](https://github.com/dianzi34/claudex/pull/54#issuecomment-7755435266), [#56](https://github.com/dianzi34/claudex/pull/56#issuecomment-7755435791), [#57](https://github.com/dianzi34/claudex/pull/57#issuecomment-7755436318), [#58](https://github.com/dianzi34/claudex/pull/58#issuecomment-7758730531), [#59](https://github.com/dianzi34/claudex/pull/59#issuecomment-7758730887), [#60](https://github.com/dianzi34/claudex/pull/60#issuecomment-7758731197), [#61](https://github.com/dianzi34/claudex/pull/61#issuecomment-7758731550), [#62](https://github.com/dianzi34/claudex/pull/62#issuecomment-7758731878), [#68](https://github.com/dianzi34/claudex/pull/68#issuecomment-7758732226) | ✅     |

| Requirement                                         | Evidence                                                                                                                                                                                                                                                                            | Status |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| At least one skill iterated v1 → v2 from real usage | [`.claude/skills/review-pr/CHANGELOG.md`](../../.claude/skills/review-pr/CHANGELOG.md): v1's first real run (PR #27) could not run past commits (`git worktree add` was denied), so v2 exports each commit with `git archive` and runs its tests; v1 kept in `versions/SKILL.v1.md` | ✅     |

#### 4.2.3 Hooks (W12) — min 2

| Hook                                           | Event                      | Config (`.claude/settings.json`)                                          | What it enforces                                                                                                                                                                                                                                                                      | Evidence it fired                                                                                                                                                                                                                         | Owner | Status |
| ---------------------------------------------- | -------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ |
| Auto-format on edit (Prettier)                 | PostToolUse                | `hooks.PostToolUse` (Edit / Write) → `.claude/hooks/prettier-on-edit.mjs` | Runs Prettier on the file Claude just edited, so formatting never drifts (#52)                                                                                                                                                                                                        | [`hook-scripts-test.txt`](evidence/hooks/hook-scripts-test.txt) (scripts run with sample events); live session: [`live-session-2026-12-15.md`](evidence/hooks/live-session-2026-12-15.md)                                                 | Xinyu | ✅     |
| Block `git commit` containing `Co-Authored-By` | PreToolUse                 | `hooks.PreToolUse` (Bash) → `.claude/hooks/block-co-authored-by.mjs`      | Blocks (exit 2) a `git commit` whose message has a `Co-Authored-By` trailer: team rule, no AI attribution in commits (#52)                                                                                                                                                            | [`hook-scripts-test.txt`](evidence/hooks/hook-scripts-test.txt) (scripts run with sample events); live session: [`live-session-2026-12-15.md`](evidence/hooks/live-session-2026-12-15.md)                                                 | Xinyu | ✅     |
| Run typecheck + tests before finishing         | Stop (quality enforcement) | `hooks.Stop` → `.claude/hooks/stop-typecheck-test.mjs`                    | `next typegen` + `typecheck` + `vitest run` when Claude finishes; on failure it blocks the stop once and tells Claude what failed (`stop_hook_active` prevents loops; an intentional TDD red step may stop); a check that can't run is reported without hiding the other checks (#56) | [`stop-hook-test.txt`](evidence/hooks/stop-hook-test.txt) (hook script run directly); live session: [`stop-hook-live-2026-12-15.txt`](evidence/hooks/stop-hook-live-2026-12-15.txt) (blocked a stale install, then passed after `npm ci`) | Bo    | ✅     |

#### 4.2.4 MCP Servers (W12) — min 1

| Server     | Config in `.mcp.json` | Used for      | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Owner | Status |
| ---------- | --------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ------ |
| GitHub     | yes                   | issues/PRs    | [`docs/hw5/MCP_SETUP_MACOS.md`](../hw5/MCP_SETUP_MACOS.md); screenshots [`mcp-1-list-connected.png`](../hw5/evidence/bo/mcp-1-list-connected.png), [`mcp-3-mcp-dialog-47-tools.png`](../hw5/evidence/bo/mcp-3-mcp-dialog-47-tools.png); used by `/review-pr` v2 ([`hw5-skill-v2-pr28.txt`](../hw5/evidence/bo/hw5-skill-v2-pr28.txt)) ; P3 live call `list_pull_requests` (Xinyu, 2026-12-15): [`live-session-2026-12-15.md`](evidence/hooks/live-session-2026-12-15.md) | Bo    | ✅     |
| Playwright | `TODO`                | E2E authoring | Not used: the GitHub MCP server is the required one; E2E was written without MCP (#70)                                                                                                                                                                                                                                                                                                                                                                                   | Xinyu | n/a    |

#### 4.2.5 Agents (W12–W13) — min 1

| Agent                       | Type (sub-agent / team / Agent SDK in app)                                                               | Location                              | Evidence of use (log / PR / screenshot)                                                                                                       | Owner | Status          |
| --------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------- |
| security-reviewer           | sub-agent                                                                                                | `.claude/agents/security-reviewer.md` | [run on PR #59](evidence/agents/security-reviewer-pr59.md) (1 Medium, 3 Low) — added by [PR #60](https://github.com/dianzi34/claudex/pull/60) | Bo    | In review (#60) |
| (not used) Agent SDK in app | no SDK tokens provided; app uses demo/Anthropic/OpenAI providers instead — not claimed as an Agents item | —                                     | —                                                                                                                                             | —     | n/a             |

#### 4.2.6 Parallel Development (W12)

| Requirement                             | Evidence                                                                                                                                                                                                                                                             | Owner | Status           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ---------------- |
| Worktree usage for parallel development | Bo: [`bo-worktree-list.txt`](evidence/worktrees/bo-worktree-list.txt) (15 worktrees, one per issue branch); Xinyu: [`xinyu-worktrees.md`](evidence/parallel/xinyu-worktrees.md) (8 worktrees: #53, #63, #64, #69, #73, #67)                                          | Both  | Bo ✅; Xinyu TBD |
| ≥ 2 features developed in parallel      | Bo: `feat/43-role-rotation` (#54, 12/14 22:41Z → 12/15 22:14Z) ∥ `feat/44-prisma-repo` (#58, 12/15 00:08Z → 12/16 02:24Z) ∥ `feat/45-run-round-demo` (#59, 12/15 00:23Z → 12/16 01:33Z); later `feat/65-api-routes` ∥ `feat/38-e2e-demo-flow` (12/15); Xinyu: `TODO` | Both  | Bo ✅; Xinyu TBD |

#### 4.2.7 Writer/Reviewer Pattern + C.L.E.A.R. (W12)

| PR                                                 | Writer (agent session / partner) | Reviewer (agent session / partner)                                 | C.L.E.A.R. comment link                                                                                                                                        | AI disclosure present                 | Status    |
| -------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------- |
| [#54](https://github.com/dianzi34/claudex/pull/54) | Bo + Claude Code (`/tdd-ac`)     | Xinyu (C.L.E.A.R.), then Bo revised                                | [first](https://github.com/dianzi34/claudex/pull/54#issuecomment-7728461211), [re-review](https://github.com/dianzi34/claudex/pull/54#issuecomment-7755435266) | % AI · tool · human review · security | ✅ merged |
| [#63](https://github.com/dianzi34/claudex/pull/63) | Xinyu + Claude Code              | Bo with `/review-pr` (fresh session, re-ran each red/green commit) | [review](https://github.com/dianzi34/claudex/pull/63#issuecomment-7754952724)                                                                                  | % AI · tool · human review · security | Reviewed  |
| [#69](https://github.com/dianzi34/claudex/pull/69) | Xinyu + Claude Code              | Bo with `/review-pr`                                               | [review](https://github.com/dianzi34/claudex/pull/69#issuecomment-7756753634)                                                                                  | % AI · tool · human review · security | Reviewed  |

(Minimum 2 PRs. C.L.E.A.R. = Context, Logic, Evidence, Architecture, Risk — course W11 slide "The C.L.E.A.R. Framework". Writer/Reviewer per W11: agent 1 writes, agent 2 (sub-agent or fresh session) reviews with C.L.E.A.R., agent 1 revises, a human signs off. AI Disclosure fields per W11 "PR Metadata for AI Code": % AI-generated, AI tool, human review, security check.)

#### 4.2.8 Test-Driven Development (W11)

| Feature (AC)                                               | Red commit (failing test only)                                   | Green commit                                                     | Refactor commit | Status          |
| ---------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- | --------------- | --------------- |
| Role rotation AC-21 (#54, Bo)                              | `a2a7a74`                                                        | `89c1ebf`                                                        | —               | ✅ on `main`    |
| Role rotation AC-22, AC-23, AC-25, AC-26 (#54, Bo)         | `3b59aec`, `481854a`, `b6ed385`, `9681f62`                       | `5ef2d2a`, `6a9c2bd`, `aa89a53`, `e2f9e12`                       | —               | ✅ on `main`    |
| runRound AC-27, AC-28, AC-30, AC-32 (#59, Bo)              | `4e5c5d3`, `ac14b3a`, `f7c6265`, `5965f1b`                       | `a791fd4`, `44ae5b9`, `926c963`, `df7257e`                       | —               | In review (#59) |
| Prisma repositories + per-team template ids (#58, Bo)      | `a170b25`, `818b4e4`                                             | `9faad43`, `8e29690`                                             | —               | In review (#58) |
| Permissions AC-15 … AC-20 (#53, Xinyu)                     | `0a1fee5`, `57cacd1`, `7ac0ae1`, `81e6b6b`, `65c9440`, `12ffcc9` | `44969bc`, `49fdbf7`, `2ffaa5f`, `535a6eb`, `8413d88`, `a658f1f` | —               | ✅              |
| Task creation + membership AC-33 … AC-35 (#63, Xinyu)      | `bc04c13`, `da9110e`, `66b27ce`                                  | `e24378e`, `7b2cb45`, `5e4c57f`                                  | —               | ✅              |
| Owner decision + comments AC-36, AC-37 (#64, Xinyu)        | `fda852c`, `c80127f`                                             | `214d761`, `7d2d054`                                             | —               | ✅              |
| Admin members, roles, templates AC-38 … AC-40 (#69, Xinyu) | `3d8eac4`, `cc02e93`, `c958790`                                  | `144a4c1`, `b72366c`, `e60844e`                                  | —               | ✅              |

| Requirement                       | Evidence                                                                                                                                                   | Owner | Status |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ |
| Unit + integration tests (Vitest) | `tests/unit/`, `tests/integration/`                                                                                                                        | Both  | TBD    |
| ≥ 1 E2E test (Playwright)         | `tests/e2e/`                                                                                                                                               | Xinyu | TBD    |
| ≥ 70% coverage                    | CI job 3 on `main` (https://github.com/dianzi34/claudex/actions/runs/49696512497/job/153083106164): 90.44% lines, 94.11% branches; the job fails below 70% | Both  | ✅     |

#### 4.2.9 CI/CD Pipeline (W14) — GitHub Actions

| Stage                                            | Workflow / job                    | Green run link                                                                                                                                                                                                            | Owner | Status                         |
| ------------------------------------------------ | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------ |
| Lint (ESLint + Prettier)                         | `ci.yml` job 1                    | [run 49696512497 / job 1](https://github.com/dianzi34/claudex/actions/runs/49696512497/job/153083106110)                                                                                                                  | Bo    | ✅                             |
| Type check (`tsc --noEmit`)                      | `ci.yml` job 2                    | [job 2](https://github.com/dianzi34/claudex/actions/runs/49696512497/job/153083105593)                                                                                                                                    | Bo    | ✅                             |
| Unit + integration tests                         | `ci.yml` job 3 (Postgres service) | [job 3](https://github.com/dianzi34/claudex/actions/runs/49696512497/job/153083106164); integration tests run once #58 is merged                                                                                          | Bo    | ✅ unit; integration after #58 |
| E2E (Playwright)                                 | `ci.yml` job 5                    | [job 5](https://github.com/dianzi34/claudex/actions/runs/49696512497/job/153083608732) passes but only takes the skip path on `main` (no `playwright.config.ts` until [#70](https://github.com/dianzi34/claudex/pull/70)) | Bo    | TBD (after #70)                |
| Security scan (`npm audit`)                      | `ci.yml` job 6                    | [job 6](https://github.com/dianzi34/claudex/actions/runs/49696512497/job/153083106093)                                                                                                                                    | Bo    | ✅                             |
| AI PR review (claude-code-action or `claude -p`) | `ci.yml` job 7                    | configured; every PR run fails before the first turn because of the `CLAUDE_CODE_OAUTH_TOKEN` ([#71](https://github.com/dianzi34/claudex/pull/71)); no real review comment yet                                            | Bo    | TBD (token)                    |
| Preview deploy (Vercel)                          | `deploy.yml`                      | [run on #73](https://github.com/dianzi34/claudex/actions/runs/49713229817)                                                                                                                                                | Xinyu | ✅                             |
| Production deploy on merge to main               | `deploy.yml`                      | TBD: first run when #73 merges                                                                                                                                                                                            | Xinyu | TBD                            |

#### 4.2.10 Security (W14) — min 4 gates

| Gate                                                  | Evidence                                                                                                                                                                                                      | Owner | Status          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------- |
| Pre-commit secrets detection (Gitleaks or equivalent) | `.githooks/pre-commit` + [`docs/SECURITY_SETUP.md`](../SECURITY_SETUP.md); blocked fake token: [`gitleaks-pre-commit-blocked.txt`](evidence/hooks/gitleaks-pre-commit-blocked.txt) (captured by Xinyu in #52) | Bo    | ✅              |
| Dependency scanning (`npm audit` in CI)               | [CI job 6 on `main`](https://github.com/dianzi34/claudex/actions/runs/49696512497/job/153083106093) (fails on high or critical)                                                                               | Bo    | ✅              |
| SAST tool or security-focused sub-agent               | `.claude/agents/security-reviewer.md` + [sample output](evidence/agents/security-reviewer-pr59.md) ([PR #60](https://github.com/dianzi34/claudex/pull/60))                                                    | Bo    | In review (#60) |
| Security acceptance criteria in Definition of Done    | [`docs/DEFINITION_OF_DONE.md`](../DEFINITION_OF_DONE.md) §2 "Security acceptance criteria" (9 items), imported in CLAUDE.md (#52)                                                                             | Xinyu | ✅              |
| OWASP Top 10 awareness documented in CLAUDE.md        | `docs/OWASP.md`, imported by `@docs/OWASP.md` in CLAUDE.md ([PR #61](https://github.com/dianzi34/claudex/pull/61))                                                                                            | Bo    | In review (#61) |

## 5. Pair Process

| Requirement                                     | Evidence                                                                                                        | Owner | Status           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----- | ---------------- |
| Sprint 1 (12/13–12/14): planning                | `docs/p3/process/sprint-1-planning.md`                                                                          | Xinyu | ✅               |
| Sprint 1: retrospective                         | `docs/p3/process/sprint-1-retro.md` (Xinyu's points added in #67)                                               | Bo    | ✅               |
| Sprint 2: planning                              | `docs/p3/process/sprint-2-planning.md` (agreed by Xinyu on #57, 12/15)                                          | Bo    | ✅               |
| Sprint 2: retrospective                         | `docs/p3/process/sprint-2-retro.md` (#67; Bo's points TBD)                                                      | Xinyu | ✅ Xinyu; Bo TBD |
| GitHub Issues with testable acceptance criteria | issue list link                                                                                                 | Both  | TBD              |
| Branch-per-issue workflow with PR reviews       | PR list link                                                                                                    | Both  | TBD              |
| Async standups ≥ 3 per sprint per partner       | `standups/xinyu.md`, `standups/bo.md` — counts: S1 Xinyu:1 Bo:3, S2 Xinyu:2 (third tonight) Bo:3 (third in #72) | Both  | Bo ✅; Xinyu TBD |
| C.L.E.A.R. applied in PR reviews                | see 4.2.7                                                                                                       | Both  | TBD              |

## 6. Deliverables

| Deliverable                                                                | Link / path                                                                        | Owner                       | Status         |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------- | -------------- |
| GitHub repository with full `.claude/` config (skills, hooks, agents, MCP) | `TODO`                                                                             | Both                        | TBD            |
| Deployed application (Vercel production URL)                               | https://claudex-pi.vercel.app                                                      | Xinyu                       | 🟡 (after #73) |
| CI/CD pipeline, all stages passing                                         | `TODO` Actions run on `main`                                                       | Both                        | TBD            |
| README with Mermaid architecture diagram                                   | `README.md`                                                                        | Xinyu                       | TBD            |
| Technical blog post (pair effort; Medium / dev.to / similar)               | draft: [PR #62](https://github.com/dianzi34/claudex/pull/62); published URL `TODO` | Bo (draft) + Xinyu (review) | TBD            |
| Video demonstration (5–10 min: app + Claude Code workflow)                 | `TODO` — length `mm:ss`                                                            | Xinyu (app) + Bo (workflow) | TBD            |
| Individual reflection — Xinyu Li (500 words)                               | `docs/p3/reflections/xinyu.md`                                                     | Xinyu                       | ✅ (#67)       |
| Individual reflection — Bo Pang (500 words)                                | `docs/p3/reflections/bo.md`                                                        | Bo                          | ✅ (#72)       |
| Showcase Google Form (name, URLs, thumbnail, video, blog)                  | submitted on `TODO`                                                                | Both                        | TBD            |

Reflection skeleton (≈500 words each, specific to Claude Code): what I built · which Claude Code feature changed how I worked, with one concrete example (a hook that blocked something, why a skill went v1→v2, a worktree/agent moment) · what went wrong with AI output and how I caught it · what I would do differently.

## 7. Rubric Self-Check (200 pts)

| Category             | Pts | Where the evidence is         | Self-assessed gaps |
| -------------------- | --- | ----------------------------- | ------------------ |
| Application Quality  | 40  | Section 3, Section 4.1        |                    |
| Claude Code Mastery  | 55  | Sections 4.2.1–4.2.7          |                    |
| Testing & TDD        | 30  | Section 4.2.8                 |                    |
| CI/CD & Production   | 35  | Section 4.2.9, Section 4.2.10 |                    |
| Pair Process         | 25  | Section 5                     |                    |
| Documentation & Demo | 15  | Section 6                     |                    |

## 8. Bonus (optional, up to 10)

| Bonus                                       | Evidence                                                                                                | Status    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------- |
| Property-based testing with fast-check (+3) | AC-24 reviewer ≠ writer for any mode and round 0–1000: `tests/unit/roles/role-properties.test.ts` (#54) | ✅        |
| Mutation testing with Stryker (+3)          |                                                                                                         | Not doing |
| Agent SDK feature in app (+4)               | not attempted (no SDK tokens)                                                                           | Not doing |

## 9. AI Usage and Contribution Notes

Per-partner summary of commits/PRs authored and reviewed (the grade can shift ±10% on contribution balance):

|          | Commits                                 | PRs authored | PRs reviewed                                                                                |
| -------- | --------------------------------------- | ------------ | ------------------------------------------------------------------------------------------- |
| Xinyu Li | 107 on `main` (non-merge, 12/15 20:30)  | 17 (HW4–P3)  | P3 C.L.E.A.R. reviews: #54, #55, #56, #57 (first + re-review), #58, #59, #60, #61, #62, #68 |
| Bo Pang  | 61 on `main` (non-merge, 12/15 evening) | 18 (HW4–P3)  | 10 with C.L.E.A.R.: #27, #28, #31, #51, #52, #53, #63, #64, #67, #69                        |
