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

## Sprint 2 (12/15 – 12/16)

### 2026-12-15 afternoon

- **Done:** Since the last entry: #34 sign-in + `authorize()` (AC-15…AC-20)
  finished with a live GitHub sign-in check and merged as PR #53. #35 task
  list / create (AC-33…AC-35, PR #63) and #36 task detail with decide and
  comment (AC-36, AC-37, PR #64), each in its own worktree. C.L.E.A.R.
  reviews of Bo's #54, #55, #56 and #57 posted. Sprint 2 split agreed with
  Bo (he takes #38 E2E, #42 README and the task API routes). Today: #37
  admin page built locally — invite members, change roles, checklist
  templates (AC-38…AC-40), 356 tests, 85% lines.
- **Next:** Manual check of #37, then open its PR; retarget #63 to `main`.
  Re-review #54, #56, #57; first reviews of #58, #59, #60, #61, #62, #65.
  Add the "Run next step" button to #64 once #59 merges. Start #40 Vercel
  deploy with Neon.
- **Blockers:** GitHub was unreachable from my laptop network from
  16:35 (HTTPS to github.com timed out); fixed at 16:55 by switching to a
  phone hotspot. AC numbers clash: #65 uses AC-36…AC-41, already taken by
  #64/#37. The `CLAUDE_CODE_OAUTH_TOKEN` repo secret is not set yet, so the
  AI review stage still only skips.

### 2026-12-15 evening

- **Done:** Fixed my GitHub access (phone hotspot) and pushed the afternoon
  standup (PR #67). Retargeted #63 to `main` (no conflicts). Set the
  `CLAUDE_CODE_OAUTH_TOKEN` repo secret, so Bo can check that the AI review
  posts a real comment. Posted C.L.E.A.R. re-reviews of #54, #56 and #57
  (all approve with nits; for #56, a step that times out can hide a real
  failure in another step). Tested #37 by hand in the browser: found that
  saving a template gave no feedback, fixed it (`Saving…` / `Saved.`), and
  opened PR #69 (AC-38…AC-40, 356 tests, 85.5% lines). Agreed with Bo that
  he switches the container to Prisma and I add `prisma migrate deploy` to
  the Vercel build in #40.
- **Next:** Finish and post first reviews of #58, #59, #60, #61, #62 and
  #65 (reviewer sub-agents running). After #59 merges, add the "Run next
  step" button to #64. Tomorrow: #40 Vercel deploy with Neon, Sprint 2
  retro, video and reflection.
- **Blockers:** The "Run next step" button waits for #59 (stacked on #54).
  #63 → #64 → #69 are stacked, so they need Bo's reviews in that order.
  #65's ACs still need renumbering from AC-41.
