# Async standups — Xinyu Li

Format: Done / Next / Blockers. Written on the day, never back-filled.
Two per day (morning, evening) during the 2-day sprints.

## Sprint 1 (12/13 – 12/14)

### 2026-12-13 evening

- **Done:** Before the sprint: P3 plan, submission template and context
  (PR #31); issues #32–#50 with testable ACs; set up the new laptop (Node 24,
  gh, Gitleaks). Today: Day-0 contract — ports, zod request schemas,
  in-memory fakes, demo agent, container, shared contract tests, CLAUDE.md
  update for P3 (PR #51, 193 tests, 100% coverage). Tooling and security —
  PR template with C.L.E.A.R. and AI Disclosure, two Claude Code hooks
  (block `Co-Authored-By`, Prettier on edit), Gitleaks pre-commit, Definition
  of Done with security criteria (PR #52; #33 and #41 merged into #39).
  Checked the C.L.E.A.R. wording against the W11 slides and fixed it in
  SUBMISSION.md.
- **Next:** #34 Auth.js sign-in + `authorize()` with TDD (red → green per
  AC); start #35 task list / create UI on the fakes in a second worktree.
- **Blockers:** Waiting for Bo's review of PRs #31, #51, #52. Need Bo's OK on
  moving the sprint dates (Sprint 1 = 12/13–12/14). GitHub MCP needs a new
  Claude Code session in the repo folder before we can record MCP evidence.
