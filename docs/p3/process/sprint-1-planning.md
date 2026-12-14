# Sprint 1 — Planning

Written: 2026-12-13 (evening) by Xinyu Li. Reviewed by: Bo Pang (agreed to the new dates on 12/13).

## Dates

**Sprint 1: Sun 12/13 – Mon 12/14. Sprint 2: Tue 12/15 – Wed 12/16 (due).**

PLAN Section 0 had Sprint 1 as 12/11–12/13. Planning, machine setup and
issue creation took 12/11–12/12 and no standups were written in those days,
so we start Sprint 1 on 12/13 instead of back-filling. To reach 3 standups
per partner per sprint in 2 days, each of us posts an async standup in the
morning and in the evening (`docs/p3/process/standups/`). Bo agreed.

## Sprint goal

Everything the app and the pipeline need to exist on a fake backend: the
Day-0 contract, tooling and security gates, sign-in with role checks, the
role rotation rules, the task UI, the Prisma repository and a first CI.

## Done before the sprint started (12/11–12/12)

- Plan, submission template and context: PR #31.
- Issues #32–#50 with testable acceptance criteria; milestones per sprint.
- New machine set up (Node 24, gh, Gitleaks).

## Sprint backlog

| Issue | What                                                                           | Owner | Status         |
| ----- | ------------------------------------------------------------------------------ | ----- | -------------- |
| #32   | Day-0 contract: ports, API contracts, fakes, container                         | Xinyu | PR #51, review |
| #39   | PR template, Claude Code hooks, Gitleaks, Definition of Done (merges #33, #41) | Xinyu | PR #52, review |
| #34   | Auth.js sign-in + `authorize()` (TDD feature 2)                                | Xinyu | To do          |
| #35   | UI: task list and create task                                                  | Xinyu | To do          |
| #36   | UI: task detail, versions, feedback, owner decision                            | Xinyu | To do          |
| #43   | Role rotation (TDD feature 3 + fast-check)                                     | Bo    | To do          |
| #44   | Prisma + Neon schema and `PrismaTaskRepository`                                | Bo    | To do          |
| #46   | GitHub Actions CI pipeline                                                     | Bo    | To do          |
| #47   | Stop hook: typecheck + tests                                                   | Bo    | To do          |

Each issue is one branch and one PR, reviewed by the other partner with
C.L.E.A.R. (Context, Logic, Evidence, Architecture, Risk) and the AI
Disclosure fields from the PR template.

## Parallel work

Each of us works in two worktrees at once (Xinyu: `#34` ∥ `#35`;
Bo: `#43` ∥ `#44`), so the branch history shows features built in parallel.

## Risks

- Time: the app, pipeline and deliverables in 4 days. Cut line in PLAN
  Section 1; P2 (live providers, key encryption, usage limit) is out by
  default.
- The AI PR review job needs a Claude credential; to be settled in #46.
- TDD needs 3 features: the state machine (HW4/HW5), `authorize` (#34) and
  role rotation (#43). Both new ones must show red before green.

## Retrospective

Sprint 1 retro: `docs/p3/process/sprint-1-retro.md` (Bo, 12/14).
