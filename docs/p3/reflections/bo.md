# Reflection — Bo Pang

## What I built

In ClaudeX I owned the backend and the delivery pipeline:

- role rotation (`assignRoles`, with a fast-check property test showing the writer never reviews its own work);
- the Prisma repositories;
- `runRound` with the demo and live agent providers;
- the task API routes;
- the seven-job GitHub Actions pipeline;
- the Stop hook and the security-reviewer sub-agent;
- the gated Playwright E2E login.

In this repo I opened 18 PRs over the semester and made 26 red commits, each followed by a green one.

## The feature that changed how I worked

The feature that changed my work most was a skill: `/review-pr`. I wrote v1 for HW5. Its first real run, on PR #27, showed a gap. The skill told Claude to check the red → green order but not how to run an old commit. Claude tried `git worktree add`, the permission was denied, and the most important evidence ended up under "Not checked". So v2 exports each commit with `git archive` into a scratch folder and runs its tests there, without touching my checkout.

That change paid off in P3. Reviewing Xinyu's admin page (#69), the skill re-ran all eleven commits. Its draft flagged in the Risk column that members were now keyed by GitHub login; I checked the code and agreed. A login can be renamed and then claimed by someone else, so that is an account-takeover risk. The same review exposed a bug in my own #58: `saveTemplate` upserted by `id` alone, so another team's save could move a template. I fixed it red → green the same night, with a contract test that failed only on PostgreSQL.

## Where the AI went wrong, and how I caught it

The AI was most wrong when it sounded most sure.

- **The AI review token.** Our AI review job failed after one turn at $0 cost. Claude decided the cause was an empty `ANTHROPIC_API_KEY` shadowing the OAuth token. That sounded right, so I built #71 to pass only the credential that is set. The run failed exactly the same way. The theory was wrong, and I said so in the PR instead of quietly closing it.
- **The Stop hook.** Its first version exited early when one step timed out, so a real type error could slip through. Claude didn't catch it; Xinyu did, in review. I fixed it and re-tested with a deliberate type error.
- **AC numbers.** We hit the same collision twice. Each time, Claude picked the next "free" numbers by reading only my branch, not Xinyu's open PRs. Xinyu's standup flagged the second clash.

Each time, what caught the mistake was evidence: a CI run, a partner's review or a test, not a better prompt.

## What I would do differently

- **Allocate shared numbers in one place.** AC ids and migrations should come from one file that both of us edit first, not be guessed from a single branch.
- **Test credentials locally before wiring them into CI.** One local `claude -p` run with the token, before it became a repo secret, would have answered in a minute what #71 took a whole CI round-trip to show.
- **Keep PR stacks shallow.** At the end of Sprint 2 I had nine open PRs, several stacked on Xinyu's, all waiting for one reviewer. Shorter PRs merged daily would have spread the review load and kept `main` deployable.

Claude Code made me faster, but the hooks, the skill's verification steps and Xinyu's reviews are what made that speed safe.
