# Sprint 1 — Retrospective

Written: 2026-12-14 (evening) by Bo Pang. Input from Xinyu Li: TBD.

Sprint 1 ran from Sun 12/13 to Mon 12/14 (`sprint-1-planning.md`). Every fact
below links to a PR or commit. Opinions are marked as ours.

## Sprint goal: what got done

| Issue | What                                  | Owner | End of sprint                                                              |
| ----- | ------------------------------------- | ----- | -------------------------------------------------------------------------- |
| #32   | Day-0 contract                        | Xinyu | ✅ merged (#51)                                                            |
| #39   | PR template, hooks, Gitleaks, DoD     | Xinyu | ✅ merged (#52)                                                            |
| #34   | Auth.js sign-in + `authorize()` (TDD) | Xinyu | 🟡 PR #53, draft: TDD done, C.L.E.A.R. review posted, live OAuth check TBD |
| #35   | UI: task list and create task         | Xinyu | ⬜ not started (no PR)                                                     |
| #36   | UI: task detail and owner decision    | Xinyu | ⬜ not started (no PR)                                                     |
| #43   | Role rotation (TDD + fast-check)      | Bo    | 🟡 PR #54, waiting for review                                              |
| #44   | Prisma schema + repositories          | Bo    | 🟡 PR #58, waiting for review; Neon check TBD                              |
| #46   | CI pipeline                           | Bo    | 🟡 PR #55, first run 6/7 green (npm audit waits on #53)                    |
| #47   | Stop hook                             | Bo    | 🟡 PR #56, waiting for review                                              |

Pulled forward from Sprint 2: #45 `runRound` (PR #59), #48 security-reviewer
(PR #60) and #49 OWASP notes (PR #61).

**Result:** the code for 7 of the 9 sprint issues exists and is tested, but
only 2 are merged. The UI (#35, #36) has not started, so the sprint goal ("Everything the
app and the pipeline need to exist on a fake backend") is **not met**. There is no page to click
through yet.

## What went well

- **Strict TDD held up.** #53 (AC-15 … AC-20) and #54 (AC-21 … AC-26) both have
  a red commit before every green. #53's reviewer (Bo) re-ran each commit on
  its own to check; Xinyu did the same for #54 on 12/15. Where a test passed when it was written (AC-24, AC-29, AC-31),
  the commit says so, and a temporary mutation showed the test can fail.
- **Parallel worktrees worked.** Bo ran 7 worktrees (#43, #44, #45, #46, #47,
  #48, #49) with no clashes. #59 was stacked on #54 instead of waiting.
- **The Day-0 contract paid off.** #58 only had to pass Xinyu's shared
  `tests/contract/` suites, and #59 plugged into the `AgentProvider` port.
  Neither needed changes on Xinyu's side.
- **The security gates found real problems.** The `security-reviewer` agent
  found a prompt-injection gap and an unhandled reply shape in Bo's own #59,
  and both were fixed red → green. `npm audit` showed that Prisma 7.10.1
  pulls in a vulnerable `effect`, which we overrode.
- **C.L.E.A.R. reviews with evidence.** The #51, #31, #52 and #53 reviews
  re-ran the tests and checks instead of trusting the PR text.

## What didn't go well

- **Reviews and merges are the bottleneck.** At the end of the sprint Bo has 8
  open PRs (#54–#61) and none are merged. The more PRs wait, the more merge
  conflicts we'll have (`package-lock.json` in #54 / #58, `docs/ARCHITECTURE.md`).
- **The UI didn't start.** Without #35 / #36 there's nothing to demo, and E2E
  (#38) and the deploy (#40) can't really begin.
- **Missed standups.** Bo: 3, all on 12/14 (none on 12/13, no morning
  entries). Xinyu: 1 (12/13 evening). We didn't back-fill.
- **AI output needed catching:**
  - The PR descriptions Claude Code drafted for me claimed "Bo read every
    diff" when I had only read the session summaries. I caught it, and the
    wording was corrected on #54–#60.
  - A `prettier --check | tail` pipe hid a failing check, so an unformatted
    file was committed in #59. Fixed forward with a separate commit.
  - npm's `latest` tag for Prisma pointed to an 8.0 RC.
- **Setup gaps:**
  - The GitHub MCP server fails with an auth error (`GITHUB_PAT`).
  - No Neon connection string or OAuth App yet, so #53 and #58 each have a TBD
    check.

## Action items for Sprint 2

| Action                                                                                   | Owner | By            |
| ---------------------------------------------------------------------------------------- | ----- | ------------- |
| Merge in order: #53 → #55 → #54 → #59 (retarget to `main`) → #58 / #56 / #60 / #61 / #57 | Both  | 12/15 noon    |
| Review in two fixed slots a day (morning, after lunch) instead of whenever there is time | Both  | 12/15         |
| UI first: #35 / #36 on the fakes; switch the container to Prisma after #58               | Xinyu | 12/15         |
| Send the Neon connection string privately; add `CLAUDE_CODE_OAUTH_TOKEN`                 | Xinyu | 12/15 morning |
| Decide on `server-only` and an output-length cap (security-reviewer findings 3 and 4)    | Both  | 12/15         |
| Standups at fixed times (≈ 10:00 and 21:00), written on the day                          | Both  | 12/15–12/16   |
| Fix `GITHUB_PAT` and record real MCP evidence                                            | Bo    | 12/15         |
| Start the blog post (#50) and reflection on 12/15, not on the last night                 | Bo    | 12/15         |

## Xinyu's points

Added on 12/15 (evening) by Xinyu Li.

- **Went well:** the Day-0 contract (#51) let us build in parallel without
  waiting on each other; strict red/green, with each of us re-running the
  other's commits one by one; the Gitleaks pre-commit and the
  Co-Authored-By hook (#52) worked from day one.
- **Didn't go well:** Sprint 1 started late (12/13); I missed both 12/14
  standups, so I have one Sprint 1 entry; #53 sat stacked on #51 waiting for
  review, which delayed the UI.
- **Change:** standups at fixed times; small PRs merged within hours; fewer
  stacked PRs.
