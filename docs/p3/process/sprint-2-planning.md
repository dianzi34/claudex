# Sprint 2 — Planning

Drafted: 2026-12-14 (evening) by Bo Pang. Agreed with Xinyu Li: TBD
(12/15 morning). The split and the cut line below are proposals until she
agrees.

## Dates and hard stop

**Sprint 2: Tue 12/15 – Wed 12/16.** The submission is due **12/16 at 2:59am**,
so everything has to be finished on the night of **12/15**. Treat 12/15 at
23:00 as the real deadline and keep the last hours for the submission itself.

## Sprint goal

**A deployed ClaudeX that a grader can use end to end in demo mode:** sign
in, create a task with a checklist, run rounds until the agents hand it to
the Owner, then approve or reject. Plus every P3 deliverable: README, blog
post, video, both reflections, SUBMISSION.md and the Showcase form.

## Carried over from Sprint 1 (`sprint-1-retro.md`)

The code for most of Sprint 1 exists but isn't merged. Merge order, so each
PR lands on a green CI:

1. **#53** auth (Xinyu: live OAuth check, then ready; Bo approves)
2. **#55** CI (`npm audit` turns green once #53 is in)
3. **#54** role rotation
4. **#59** `runRound` (retarget from `feat/43-role-rotation` to `main`)
5. **#58** Prisma (after #55, so CI runs its integration tests), then switch the container to Prisma
6. **#56**, **#60**, **#61**, **#57**, **#62** (docs and tooling, in any order)

Bo regenerates `package-lock.json` and fixes the `docs/ARCHITECTURE.md`
conflicts in his PRs as each one goes in.

## Sprint backlog

| Issue  | What                                                                                                       | Owner (proposed) | Priority (PLAN §1) |
| ------ | ---------------------------------------------------------------------------------------------------------- | ---------------- | ------------------ |
| #35    | UI: task list and create task                                                                              | Xinyu            | P0                 |
| #36    | UI: task detail, versions, per-item feedback, Owner approve / reject                                       | Xinyu            | P0                 |
| routes | `/api/tasks`, `/api/tasks/:id/rounds`, `/decision`, `/comments` wired to `authorize()`, zod and `runRound` | Bo (proposed)    | P0                 |
| #37    | Admin: members and roles (P0); shared checklist templates (P1)                                             | Xinyu            | P0 / P1            |
| #38    | Playwright E2E of the demo flow                                                                            | Bo (proposed)    | P0                 |
| #40    | Vercel deploy: preview on PR, production on merge, demo mode by default                                    | Xinyu            | P0                 |
| #42    | README with Mermaid diagram, run and test instructions                                                     | Bo (proposed)    | P0                 |
| #50    | Blog post (PR #62): fill TBDs, both read it, publish on dev.to                                             | Bo + Xinyu       | deliverable        |
| —      | Video, 5–10 min (app: Xinyu; Claude Code workflow: Bo)                                                     | Both             | deliverable        |
| —      | Reflections, 500 words each                                                                                | Each             | deliverable        |
| —      | Sprint 2 retro                                                                                             | Xinyu            | deliverable        |
| —      | SUBMISSION.md, final CI run on `main`, Showcase form                                                       | Both             | deliverable        |

**Why the split changes:** in the Sprint 1 plan Xinyu held every UI issue as
well as deploy, which is too much for one day. Bo's Sprint 1 issues are code
complete, so the proposal moves the API routes, E2E and the README to Bo.
Xinyu keeps the pages, the Admin page and the deploy, because the Vercel
project and the OAuth App are on her account.

## Cut line (if time runs out)

- **Cut first (P2):** live Anthropic / OpenAI calls in the deployed app (the
  adapters exist in #59 but stay unused without keys), Admin API-key storage
  and the usage limit. We say so in the README and SUBMISSION.md.
- **Then (P1):** shared checklist templates in #37, side-by-side version
  comparison in #36, and the Worker-failure retry button.
- **Never cut (P0):** sign-in, the create → rounds → Owner decision flow,
  authorization on every route, E2E of that flow, the deploy.

## Timeline for 12/15

| Time      | Xinyu                                            | Bo                                                              |
| --------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Morning   | Standup; OAuth check, #53 ready; review #55, #54 | Standup; this planning; approve #53; merge chain; fix conflicts |
| Midday    | Container → Prisma after #58; start #35          | API routes (TDD where they hold logic)                          |
| Afternoon | #36, then #37                                    | #38 E2E on the demo flow; #42 README                            |
| Evening   | #40 production deploy; standup                   | Blog TBDs and publish; reflection; standup                      |
| Night     | Video (app part); Sprint 2 retro                 | Video (Claude Code part); SUBMISSION.md; final CI on `main`     |

Reviews happen in two fixed slots (late morning and after dinner), not in
between (Sprint 1 retro action).

## Risks

- **E2E sign-in.** #38 says the test "signs in", but our only provider is
  GitHub OAuth, which a headless test can't drive. Options: a test-only
  credentials provider enabled only when `APP_MODE=demo` and `E2E=1`, or a
  session-cookie fixture. **Decide in the morning.** Whichever we pick must
  be impossible to enable in production.
- **Deploy secrets.** Vercel needs `AUTH_SECRET`, the GitHub OAuth App and
  `DATABASE_URL` (Neon). Xinyu owns these, and a deploy needs both teammates'
  confirmation (CLAUDE.md).
- **Merge conflicts** from 10+ waiting PRs. Mitigation: the order above, and Bo
  fixes his own conflicts right away.
- **Open security decisions** (security-reviewer findings 3 and 4 on #59):
  the `server-only` package and an output-length cap. Decide by midday or
  list them as known gaps.
- **Tiredness on the last night.** Start the blog, reflections and video in
  the afternoon, not after midnight.

## Standups

Two each on 12/15 (about 10:00 and 21:00), in
`docs/p3/process/standups/`, written on the day.

## Retrospective

Sprint 2 retro: `docs/p3/process/sprint-2-retro.md` (Xinyu, 12/15 night).
