# Project 3 Submission — ClaudeX

> Section order follows the Project 3 instruction exactly. Every row needs a real link or path;
> write `TBD` for anything not done yet — never fill in evidence that does not exist.
> Owner column: **Xinyu** = Xinyu Li, **Bo** = Bo Pang, **Both** = both.

|                         |                                                            |
| ----------------------- | ---------------------------------------------------------- |
| Project name            | ClaudeX                                                    |
| Team                    | Xinyu Li (GitHub: `dianzi34`) · Bo Pang (GitHub: `suprcp`) |
| Repository              | https://github.com/dianzi34/claudex                        |
| Production URL (Vercel) | `TODO`                                                     |
| Blog post               | `TODO`                                                     |
| Demo video (5–10 min)   | `TODO`                                                     |

---

## 1. Objective

ClaudeX: Claude and Codex (Anthropic API + OpenAI API) check each other's work against a user-written checklist; a human gives the final decision. One paragraph on the problem (manual copy-paste between two AIs, no stopping point, no shared checklists), target users, and why it is portfolio-worthy.

`TODO`

## 2. Approval Requirement

| Item                                                                           | Evidence                                                | Status |
| ------------------------------------------------------------------------------ | ------------------------------------------------------- | ------ |
| Project idea approved by professor on Slack #projects ≥ 1 week before deadline | Proposal text + approval screenshot / permalink: `TODO` | TBD    |
| Date posted / date approved                                                    | `TODO`                                                  | TBD    |

## 3. Functional Requirements

| Requirement                                         | Evidence                                                    | Owner | Status |
| --------------------------------------------------- | ----------------------------------------------------------- | ----- | ------ |
| Production-ready application solving a real problem | `TODO` (README link)                                        | Both  | TBD    |
| 2+ user roles or distinct feature areas             | Owner / Collaborator / Admin — `TODO` (screens + code path) | Xinyu | TBD    |
| Real-world use case (new idea)                      | `TODO` (approval message addresses this)                    | Both  | TBD    |
| Portfolio/interview-worthy quality                  | `TODO` (screenshots)                                        | Xinyu | TBD    |
| Deployed and accessible via public URL              | `TODO`                                                      | Xinyu | TBD    |

## 4. Technical Requirements

### 4.1 Architecture

| Requirement                             | Choice                     | Evidence                             | Owner | Status |
| --------------------------------------- | -------------------------- | ------------------------------------ | ----- | ------ |
| Next.js full-stack (App Router)         | Next.js 16                 | `src/app/`                           | Xinyu | TBD    |
| Database                                | PostgreSQL (Neon) + Prisma | `prisma/schema.prisma`, `src/infra/` | Bo    | TBD    |
| Authentication                          | Auth.js (GitHub)           | `src/auth.ts`                        | Xinyu | TBD    |
| Deployed on Vercel with preview deploys | Vercel                     | `TODO` preview URL on a PR           | Xinyu | TBD    |

Architecture diagram (Mermaid, also in README):

```mermaid
flowchart LR
  TODO[Replace with: Browser → Next.js app → domain → ports → Postgres / Demo, Anthropic, OpenAI providers]
```

### 4.2 Claude Code Mastery

#### 4.2.1 CLAUDE.md & Memory (W10)

| Requirement                                                      | Evidence                                                                      | Owner | Status |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----- | ------ |
| Comprehensive CLAUDE.md with @imports                            | `CLAUDE.md` + imported files list                                             | Both  | TBD    |
| Auto-memory usage for persistent project context                 | Screenshot of `/memory` + a note it saved/recalled                            | Both  | TBD    |
| CLAUDE.md evolution visible in git history                       | `git log --follow CLAUDE.md` output; list the commits that changed it and why | Both  | TBD    |
| Conventions, architecture decisions, testing strategy documented | Section links in CLAUDE.md / `docs/ARCHITECTURE.md` / `docs/TESTING.md`       | Both  | TBD    |

#### 4.2.2 Custom Skills (W12) — min 2

| Skill        | Path                        | Purpose | Used by   | Usage evidence                    | Status |
| ------------ | --------------------------- | ------- | --------- | --------------------------------- | ------ |
| `/tdd-ac`    | `.claude/skills/tdd-ac/`    |         | Xinyu, Bo | `TODO` log/screenshot per partner | TBD    |
| `/review-pr` | `.claude/skills/review-pr/` |         | Xinyu, Bo | `TODO`                            | TBD    |

| Requirement                                         | Evidence                                                           | Status |
| --------------------------------------------------- | ------------------------------------------------------------------ | ------ |
| At least one skill iterated v1 → v2 from real usage | `CHANGELOG.md` of each skill + the usage problem that triggered v2 | TBD    |

#### 4.2.3 Hooks (W12) — min 2

| Hook                                           | Event                      | Config (`.claude/settings.json`)                       | What it enforces                                                                                                                                                                                            | Evidence it fired                                                                                              | Owner | Status                          |
| ---------------------------------------------- | -------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------- |
| Auto-format on edit (Prettier)                 | PostToolUse                |                                                        |                                                                                                                                                                                                             | `TODO`                                                                                                         | Xinyu | TBD                             |
| Block `git commit` containing `Co-Authored-By` | PreToolUse                 |                                                        |                                                                                                                                                                                                             | `TODO`                                                                                                         | Xinyu | TBD                             |
| Run typecheck + tests before finishing         | Stop (quality enforcement) | `hooks.Stop` → `.claude/hooks/stop-typecheck-test.mjs` | `next typegen` + `typecheck` + `vitest run` when Claude finishes; on failure it blocks the stop once and tells Claude what failed (`stop_hook_active` prevents loops; an intentional TDD red step may stop) | [`stop-hook-test.txt`](evidence/hooks/stop-hook-test.txt) (hook script run directly); live-session capture TBD | Bo    | ✅ script log; live capture TBD |

#### 4.2.4 MCP Servers (W12) — min 1

| Server     | Config in `.mcp.json` | Used for      | Evidence | Owner | Status |
| ---------- | --------------------- | ------------- | -------- | ----- | ------ |
| GitHub     | yes                   | issues/PRs    | `TODO`   | Bo    | TBD    |
| Playwright | `TODO`                | E2E authoring | `TODO`   | Xinyu | TBD    |

#### 4.2.5 Agents (W12–W13) — min 1

| Agent                       | Type (sub-agent / team / Agent SDK in app)                                                               | Location                              | Evidence of use (log / PR / screenshot) | Owner | Status |
| --------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------- | ----- | ------ |
| security-reviewer           | sub-agent                                                                                                | `.claude/agents/security-reviewer.md` | `TODO`                                  | Bo    | TBD    |
| (not used) Agent SDK in app | no SDK tokens provided; app uses demo/Anthropic/OpenAI providers instead — not claimed as an Agents item | —                                     | —                                       | —     | n/a    |

#### 4.2.6 Parallel Development (W12)

| Requirement                             | Evidence                                                   | Owner | Status |
| --------------------------------------- | ---------------------------------------------------------- | ----- | ------ |
| Worktree usage for parallel development | `git worktree list` screenshot per partner                 | Both  | TBD    |
| ≥ 2 features developed in parallel      | Branch names + overlapping date ranges (`git log --graph`) | Both  | TBD    |

#### 4.2.7 Writer/Reviewer Pattern + C.L.E.A.R. (W12)

| PR      | Writer (agent session / partner) | Reviewer (agent session / partner) | C.L.E.A.R. comment link | AI disclosure present      | Status |
| ------- | -------------------------------- | ---------------------------------- | ----------------------- | -------------------------- | ------ |
| #`TODO` |                                  |                                    |                         | % AI · tool · human review | TBD    |
| #`TODO` |                                  |                                    |                         |                            | TBD    |

(Minimum 2 PRs. C.L.E.A.R. = Context, Logic, Evidence, Architecture, Risk — course W11 slide "The C.L.E.A.R. Framework". Writer/Reviewer per W11: agent 1 writes, agent 2 (sub-agent or fresh session) reviews with C.L.E.A.R., agent 1 revises, a human signs off. AI Disclosure fields per W11 "PR Metadata for AI Code": % AI-generated, AI tool, human review, security check.)

#### 4.2.8 Test-Driven Development (W11)

| Feature (AC) | Red commit (failing test only) | Green commit | Refactor commit | Status |
| ------------ | ------------------------------ | ------------ | --------------- | ------ |
| `TODO`       | `sha`                          | `sha`        | `sha`           | TBD    |
| `TODO`       |                                |              |                 | TBD    |
| `TODO`       |                                |              |                 | TBD    |

| Requirement                       | Evidence                                 | Owner | Status |
| --------------------------------- | ---------------------------------------- | ----- | ------ |
| Unit + integration tests (Vitest) | `tests/unit/`, `tests/integration/`      | Both  | TBD    |
| ≥ 1 E2E test (Playwright)         | `tests/e2e/`                             | Xinyu | TBD    |
| ≥ 70% coverage                    | `npm run test:coverage` summary: `TODO`% | Both  | TBD    |

#### 4.2.9 CI/CD Pipeline (W14) — GitHub Actions

| Stage                                            | Workflow / job | Green run link               | Owner | Status |
| ------------------------------------------------ | -------------- | ---------------------------- | ----- | ------ |
| Lint (ESLint + Prettier)                         | `ci.yml`       | `TODO`                       | Bo    | TBD    |
| Type check (`tsc --noEmit`)                      | `ci.yml`       |                              | Bo    | TBD    |
| Unit + integration tests                         | `ci.yml`       |                              | Bo    | TBD    |
| E2E (Playwright)                                 | `ci.yml`       |                              | Bo    | TBD    |
| Security scan (`npm audit`)                      | `ci.yml`       |                              | Bo    | TBD    |
| AI PR review (claude-code-action or `claude -p`) | `ci.yml`       | link to an AI review comment | Bo    | TBD    |
| Preview deploy (Vercel)                          | `deploy.yml`   |                              | Xinyu | TBD    |
| Production deploy on merge to main               | `deploy.yml`   |                              | Xinyu | TBD    |

#### 4.2.10 Security (W14) — min 4 gates

| Gate                                                  | Evidence                                              | Owner | Status |
| ----------------------------------------------------- | ----------------------------------------------------- | ----- | ------ |
| Pre-commit secrets detection (Gitleaks or equivalent) | config + a blocked-commit screenshot                  | Bo    | TBD    |
| Dependency scanning (`npm audit` in CI)               | CI run link                                           | Bo    | TBD    |
| SAST tool or security-focused sub-agent               | `.claude/agents/security-reviewer.md` + sample output | Bo    | TBD    |
| Security acceptance criteria in Definition of Done    | file path + section                                   | Xinyu | TBD    |
| OWASP Top 10 awareness documented in CLAUDE.md        | CLAUDE.md section                                     | Bo    | TBD    |

## 5. Pair Process

| Requirement                                     | Evidence                                                                                 | Owner | Status |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- | ----- | ------ |
| Sprint 1 (12/11–12/13): planning                | `docs/p3/process/sprint-1-planning.md`                                                   | Xinyu | TBD    |
| Sprint 1: retrospective                         | `docs/p3/process/sprint-1-retro.md`                                                      | Bo    | TBD    |
| Sprint 2: planning                              | `docs/p3/process/sprint-2-planning.md`                                                   | Bo    | TBD    |
| Sprint 2: retrospective                         | `docs/p3/process/sprint-2-retro.md`                                                      | Xinyu | TBD    |
| GitHub Issues with testable acceptance criteria | issue list link                                                                          | Both  | TBD    |
| Branch-per-issue workflow with PR reviews       | PR list link                                                                             | Both  | TBD    |
| Async standups ≥ 3 per sprint per partner       | `standups/xinyu.md`, `standups/bo.md` — counts: S1 Xinyu:`_` Bo:`_`, S2 Xinyu:`_` Bo:`_` | Both  | TBD    |
| C.L.E.A.R. applied in PR reviews                | see 4.2.7                                                                                | Both  | TBD    |

## 6. Deliverables

| Deliverable                                                                | Link / path                    | Owner                       | Status |
| -------------------------------------------------------------------------- | ------------------------------ | --------------------------- | ------ |
| GitHub repository with full `.claude/` config (skills, hooks, agents, MCP) | `TODO`                         | Both                        | TBD    |
| Deployed application (Vercel production URL)                               | `TODO`                         | Xinyu                       | TBD    |
| CI/CD pipeline, all stages passing                                         | `TODO` Actions run on `main`   | Both                        | TBD    |
| README with Mermaid architecture diagram                                   | `README.md`                    | Xinyu                       | TBD    |
| Technical blog post (pair effort; Medium / dev.to / similar)               | `TODO`                         | Bo (draft) + Xinyu (review) | TBD    |
| Video demonstration (5–10 min: app + Claude Code workflow)                 | `TODO` — length `mm:ss`        | Xinyu (app) + Bo (workflow) | TBD    |
| Individual reflection — Xinyu Li (500 words)                               | `docs/p3/reflections/xinyu.md` | Xinyu                       | TBD    |
| Individual reflection — Bo Pang (500 words)                                | `docs/p3/reflections/bo.md`    | Bo                          | TBD    |
| Showcase Google Form (name, URLs, thumbnail, video, blog)                  | submitted on `TODO`            | Both                        | TBD    |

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

| Bonus                                       | Evidence                                       | Status    |
| ------------------------------------------- | ---------------------------------------------- | --------- |
| Property-based testing with fast-check (+3) | reviewer ≠ writer invariant, `tests/property/` | TBD       |
| Mutation testing with Stryker (+3)          |                                                | Not doing |
| Agent SDK feature in app (+4)               | not attempted (no SDK tokens)                  | Not doing |

## 9. AI Usage and Contribution Notes

Per-partner summary of commits/PRs authored and reviewed (the grade can shift ±10% on contribution balance):

|          | Commits | PRs authored | PRs reviewed |
| -------- | ------- | ------------ | ------------ |
| Xinyu Li |         |              |              |
| Bo Pang  |         |              |              |
