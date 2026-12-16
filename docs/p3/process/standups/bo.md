# Async standups — Bo Pang

Format: Done / Next / Blockers. Written on the day, never back-filled.
Two per day (morning, evening) during the 2-day sprints.

## Sprint 1 (12/13 – 12/14)

### 2026-12-14 afternoon

- **Done:** Reviewed Xinyu's PRs #51 (Day-0 contract), #31 (P3 plan) and
  #52 (tooling and security) with C.L.E.A.R. via `/review-pr`, re-running
  tests and checks on each head, then approved and merged all three.
  Retargeted #53 to `main`. Installed Gitleaks locally; the pre-commit hook is
  active. Opened three PRs, each built in its own git worktree:
  - #54 role rotation (#43): AC-21 … AC-26, strict red → green, fast-check
    property test, 226 tests, 100% coverage.
  - #55 CI pipeline (#46): 7 stages. The first run passed 6/7; only npm audit
    fails.
  - #56 Stop hook (#47): typecheck + tests before Claude finishes, with a TDD
    red-step escape and loop guard; script-level evidence log.
- **Next:** #44 Prisma + Neon + `PrismaTaskRepository` / `PrismaTeamRepository`
  passing `tests/contract/`. Evening standup and the Sprint 1 retro tonight.
- **Blockers:**
  - Waiting for Xinyu's review of #54, #55 and #56.
  - npm audit in CI stays red until #53 (cross-spawn / minimatch fix) is merged.
  - The CI AI review job needs `CLAUDE_CODE_OAUTH_TOKEN` added as a repo secret.
  - GitHub MCP fails with "Authorization header is badly formatted"; I need to
    refresh my `GITHUB_PAT`.
  - #44 needs the Neon `DATABASE_URL`, shared privately.

### 2026-12-14 evening

- **Done (since the afternoon entry):**
  - Opened #58: Prisma 7.10.1 schema, the init migration, and `PrismaTaskRepository` / `PrismaTeamRepository` passing the shared contract suites (10/10) on a local PostgreSQL. I also gave #55's CI a throwaway Postgres service.
  - Opened #59: `runRound` and the demo / Anthropic / OpenAI providers, AC-27 … AC-32. It's stacked on #54.
  - Opened #60: the read-only `security-reviewer` sub-agent (OWASP Top 10:2025 + security DoD). Its first run on #59 found 1 Medium and 3 Low; I fixed the Medium and one Low in #59 with red → green.
  - Opened #61: `docs/OWASP.md`, imported in CLAUDE.md.
  - Posted the C.L.E.A.R. review on #53. Corrected the "Human review" lines in my PR descriptions to say what actually happened.
- **Next:** the Sprint 1 retro tonight. Tomorrow: S2 planning (morning), #50 blog post, my reflection, and the Claude Code part of the video.
- **Blockers:**
  - My 8 PRs (#54–#61) need Xinyu's review. Merge order: #53 → #55 → #54 → #59 → the rest.
  - The Neon connection string for #58's Neon check.
  - Repo secret `CLAUDE_CODE_OAUTH_TOKEN` for the AI review job.
  - Team decisions from the security review: the `server-only` package and an output-length cap.

### 2026-12-14, third entry

- **Done (since the evening entry):**
  - Wrote the Sprint 1 retro (`docs/p3/process/sprint-1-retro.md`, in #57; committed together with the evening entry); Xinyu's points are still TBD.
  - Opened #62: a first draft of the P3 blog post for dev.to (#50), about 2,300 words, with TBDs where the evidence doesn't exist yet (merged CI run, live deploy, video link).
  - Drafted the Sprint 2 planning (`docs/p3/process/sprint-2-planning.md`, in #57), earlier than planned so the 12/15 morning can go to merging. It proposes moving the API routes, #38 E2E and #42 README to me; this is a proposal until Xinyu agrees.
- **Next (12/15):** morning standup; agree the Sprint 2 split and the E2E sign-in approach with Xinyu; approve #53 once it's ready; merge in order and fix the conflicts in my PRs; then the routes, E2E and README, and in the evening the blog TBDs, my reflection and the Claude Code part of the video.
- **Blockers:**
  - Still waiting for Xinyu's review of my 9 PRs (#54–#62); nothing can merge before #53.
  - The Neon connection string for #58's Neon check.
  - Repo secret `CLAUDE_CODE_OAUTH_TOKEN` for the CI AI review job.
  - E2E sign-in: GitHub OAuth can't run headless, so we need a test-only sign-in that can't be turned on in production. To decide tomorrow morning.

## Sprint 2 (12/15 – 12/16)

### 2026-12-15 afternoon

- **Done:**
  - Re-checked #53 (head unchanged since my C.L.E.A.R. review), approved it and merged it. Then merged `main` into #55 and re-ran CI: all 7 jobs green, with `npm audit` now passing. Merged #55. The first CI run on `main` is green; E2E and AI review only took the skip path.
  - Worked through Xinyu's reviews:
    - #54: merged `main` in and added AC-21 … AC-26 to `CLAUDE.md` / `TESTING.md`; updated issue #43's ACs.
    - #56: the Stop hook now runs `tsc` / `vitest` / `next` through Node (no npx / npm / shell) and doesn't block when a tool can't start; re-tested four paths. I'm on macOS, not Windows, and said so on the PR.
    - #57: opened #65 (task API routes, AC-36 … AC-41) and fixed the retro and SUBMISSION nits.
  - Dropped the Neon check from #58 and issue #44, as agreed with Xinyu: CI's Postgres covers the tests, and #40 sets up Neon through Vercel.
  - Found two database gaps and asked Xinyu about them: `container.ts` still always uses the in-memory repositories, and nothing runs `prisma migrate deploy` against Neon.
- **Next:** #42 README (no dependencies), then the #38 Playwright setup. Start #65 once Xinyu says #35's `createTask` / `currentActor()` are ready to stack on. Evening: standup, blog TBDs, reflection.
- **Blockers:**
  - Xinyu's re-review of #54, #56 and #57, and a first review of #58 – #62.
  - Who switches the container to Prisma, and where Neon migrations run (#40?).
  - #65 depends on #35.
  - Repo secret `CLAUDE_CODE_OAUTH_TOKEN`, so the AI review job can run for real.

### 2026-12-15 evening

- **Done (since the afternoon entry):**
  - #42: opened #66, the README (problem, roles, demo mode, Mermaid architecture diagram, run and test steps). The same diagram replaces the TODO in SUBMISSION.
  - Posted a C.L.E.A.R. review on Xinyu's #63 (approve with nits). Must-fixes: retarget to `main`, and don't deploy on the in-memory team repository, because "first member is admin" would hand out admin on every fresh instance.
  - #65: opened #68, the task API routes (list, get, create, decision, comments), each AC red → green, stacked on #63. Its ACs clashed with #64's AC-36/37, so I renumbered mine to AC-38 … AC-43 with a forward commit and updated issue #65.
  - #38: opened #70, Playwright E2E stacked on #64, with a test-only sign-in. The gate is AC-44, red → green; it is never on with `VERCEL` set or in live mode, and I checked that on a real server. The spec (sign in → create task → open it) passed 3 times in a row.
- **Next:** send Xinyu the review list and the AC-number note; blog TBDs; reflection; the Claude Code part of the video; then AC-41 (rounds) and the full E2E flow once #59 and the Run button are in.
- **Blockers:**
  - None of my 11 open PRs is approved yet; #54 → #59 is the path to rounds.
  - Who switches the container to Prisma, and where Neon migrations run (#40).
  - The full E2E flow needs #59, the Run button (#64) and AC-41.
  - Repo secret `CLAUDE_CODE_OAUTH_TOKEN`.

### 2026-12-15 night

- **Done (since the evening entry):**
  - Merged #54, #56 and #57 after Xinyu's re-reviews. On #56 I first fixed her nit: a check that can't run is now reported, but the other checks still decide, so a real type error still blocks.
  - AI review: #71 splits the job into an OAuth step and an API-key step, so only the credential that is set reaches the action. The OAuth run still failed after 1 turn with $0 cost, so the empty-API-key theory was wrong. The full log hides the error text (`show_full_output` is off), so the likely cause is the token itself.
  - Reviewed Xinyu's PRs with C.L.E.A.R. Every red and green commit was re-run on its own.
    - #64: approve with nits.
    - #67: approve.
    - #69: approve with nits. The Risk point: members are now keyed by the GitHub login, and a renamed login can be re-registered by someone else.
  - AC numbers: #68 and #70 still clashed with #69 (AC-38 … AC-40). I renumbered them with forward commits: #68 is now AC-41 … AC-46 and #70 is AC-47. I updated issue #65 and both PRs to match.
  - #58: the #69 review showed that `saveTemplate` upserted by `id` alone, so another team's save could move a template. Fixed red → green: the contract test failed only on Prisma, and the fix is a composite key `(teamId, id)` plus a new migration. I also merged `main` in; 335 tests pass with PostgreSQL.
- **Next:**
  - Send Xinyu the token steps (`claude setup-token`, test it locally, overwrite the secret) and the review list.
  - Write my reflection, finish the blog TBDs and publish the post, then the Claude Code part of the video and my SUBMISSION rows.
  - After #59 merges, add AC-44 (rounds) to #68 and the full E2E flow. After #64 merges, have #68 call `decideTask` / `addComment`.
- **Blockers:**
  - My 9 open PRs (#58 – #62, #66, #68, #70, #71) are all waiting for Xinyu's review.
  - The AI review job needs a working `CLAUDE_CODE_OAUTH_TOKEN`.
  - Who switches the container to Prisma: PLAN, the Sprint 1 retro and the Sprint 2 planning all say Xinyu, but her evening standup says me. I'm asking her.
