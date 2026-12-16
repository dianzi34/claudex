# Reflection — Xinyu Li

## What I built

I wrote the P3 plan and the issues with testable acceptance criteria (#31),
then the Day-0 contract that let Bo and me work in parallel: the ports, zod
request schemas, in-memory fakes, a demo agent and shared contract tests
(#51). After that came the tooling and security baseline (PR template with
C.L.E.A.R. and AI disclosure, two hooks, Gitleaks pre-commit, Definition of
Done, #52), GitHub sign-in and the `authorize()` permission rules (#53), the
task list, task detail and admin pages (#63, #64, #69), and the Vercel and
Neon deploy pipeline (#73).

## The Claude Code feature that changed how I worked

Sub-agents as reviewers changed my part of the writer/reviewer loop the
most. On the last day I had nine of Bo's PRs to review. I started one
reviewer sub-agent per PR, each in its own scratch folder. It exported every
red and green commit with `git archive`, ran the tests for that commit on
its own, and wrote a C.L.E.A.R. draft with `path:line` evidence. Nothing was
posted until I approved the draft. Re-running each commit is what makes a
TDD history believable, and I would never have had the time to do that by
hand nine times. The reviews found real bugs, not style nits: Bo's Stop hook
let a real type error through when another step timed out, and his API
routes copied the rules of my `decideTask` instead of calling it.

Worktrees made the parallel part concrete. I built #35, #36 and #37 in
separate worktrees stacked on each other, so I could keep coding while the
one below waited for review.

## What went wrong with AI output, and how I caught it

The tests passed but the product was wrong more than once. On the admin
page the "Save template" button worked, but the page showed no feedback, so
when I clicked it in the browser it looked broken. The server log showed a
dozen successful saves; Claude had never seen the page from a user's side.
I now treat a manual click-through as part of done.

The second catch was about process. Linking the Vercel project from the CLI
silently turned on Vercel's Git integration, which deployed `main` to
production before our workflow could control it. It only showed up later in
the deployment list, and we wrote it down in the retro and told Bo instead of
hiding it. AI tools are fast at running commands, and that speed
makes side effects easy to miss.

Another catch came from a screenshot. After #37 keyed members by GitHub
login, my own row on the admin page showed a UUID. The code was right; my
browser still had a session cookie from before the change. The tests could
not see that, but it showed me which cases the PR description had to warn
about ("sign out and in once after pulling").

## What I would do differently

I would confirm the deadline and its time zone on day 0. We planned Sprint 2
around a second day that did not exist. I would also set up hosting (Vercel
project, database, OAuth App, tokens) on day 0 instead of on the last night,
merge the CI workflow before anything else so every branch is checked, and
keep stacked PRs to one level. The habit I want to keep is the one Claude
Code made cheap: asking for evidence (a re-run, a log line, a screenshot)
before believing that something works.
