# Sprint 2 — Retrospective

Written: 2026-12-15, about 20:10, by Xinyu Li. Bo's points: TBD.

Sprint 2 ran on 12/15 (`sprint-2-planning.md`). The deadline turned out to be
11:59pm on 12/15, not 12/16, so the sprint was one day. This is the state at
the time of writing; whatever lands later is recorded in `SUBMISSION.md`.
Every fact links to a PR. Opinions are marked as ours.

## Sprint goal: what got done

Goal: "A deployed ClaudeX that a grader can use end to end in demo mode".

| Issue | What                                     | Owner | At 20:10                                                    |
| ----- | ---------------------------------------- | ----- | ----------------------------------------------------------- |
| #35   | Task list and create task                | Xinyu | ✅ merged (#63)                                             |
| #36   | Task detail, decide, comment             | Xinyu | 🟡 PR #64, waiting for review; "Run next step" waits on #59 |
| #37   | Admin: members, roles, templates         | Xinyu | 🟡 PR #69, waiting for review                               |
| #40   | Vercel preview + production deploy, Neon | Xinyu | 🟡 PR #73, preview deploy green                             |
| #65   | Task API routes                          | Bo    | 🟡 PR #68, changes requested (AC numbers, reuse #64)        |
| #38   | Playwright E2E                           | Bo    | 🟡 PR #70                                                   |
| #42   | README with Mermaid                      | Bo    | 🟡 PR #66                                                   |
| #45   | `runRound` + providers (from Sprint 1)   | Bo    | 🟡 PR #59, changes requested (CI never ran, AC docs)        |
| #44   | Prisma repositories (from Sprint 1)      | Bo    | 🟡 PR #58, approved with nits; container switch to follow   |
| —     | Carry-overs #54, #56, #57; CI fix #71    | Bo    | ✅ #54, #56, #57 merged; 🟡 #71 open                        |

**Result:** every P0 piece exists as a tested PR, and the deploy pipeline
works (preview deploy green on #73). The end-to-end flow on the production
URL is **not** proven yet: it needs #59, #64 and the container switch merged.

## What went well

- **Reviews with evidence, in parallel.** Xinyu ran nine C.L.E.A.R. reviews
  on 12/15 (re-reviews of #54, #56, #57; first reviews of #58–#62, #68),
  each by a reviewer sub-agent that re-ran every red and green commit on its
  own. They found real problems, for example a Stop-hook path that hides a
  real type error when another step times out (#56) and duplicated domain
  rules in the API routes (#68).
- **Manual testing caught what tests didn't.** Clicking through #37 found a
  save button that gave no feedback; fixed in `00229de` before the PR.
- **Infrastructure as commands.** The Vercel project, Neon database and
  environment variables were set up from the CLI after one human login, so
  the steps are repeatable and listed in #73.

## What didn't go well

- **We planned around the wrong deadline.** Sprint 2 assumed a second day.
  Learning at 17:25 that it was the same night forced a re-plan.
- **Stacked PRs slowed merging.** #63 → #64 → #69 and #54 → #59 → #68 each
  waited on the one below. The Sprint 1 action "fewer stacked PRs" wasn't
  followed by either of us.
- **Network and auth friction cost about an hour.** Xinyu's home network
  blocks HTTPS to GitHub (fixed with a phone hotspot), the hotspot was too
  slow for npm, and the `gh` token lacked the `workflow` scope for
  `deploy.yml`.
- **An unplanned production deploy.** Linking the Vercel project turned on
  Vercel's Git integration, which deployed `main` to production once before
  #73's `vercel.json` could turn it off. That skipped our rule that both of
  us confirm the first production deploy.
- **CI didn't run on several PRs** (#59–#62, #68) because they were branched
  before `ci.yml` merged; nobody noticed until review.

## Action items (for the next project)

| Action                                                                         | Owner |
| ------------------------------------------------------------------------------ | ----- |
| Confirm the exact deadline and time zone on day 0 and put it in the plan       | Both  |
| Merge the CI workflow first and rebase or merge `main` into open branches      | Both  |
| Keep stacks to one level; merge within hours                                   | Both  |
| Set up hosting (project, database, OAuth App, tokens) on day 0, not last night | Xinyu |
| Turn off a platform's Git auto-deploy before linking a repo                    | Xinyu |

## Bo's points

TBD (waiting for Bo's input).
