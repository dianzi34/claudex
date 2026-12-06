# HW5 Retrospective — custom skill and MCP

Project: ClaudeX, a pure-domain workflow state machine (Next.js + TypeScript,
strict TDD). HW5 added a custom skill, `/tdd-ac`, and the GitHub MCP server.
Work is tracked in issue #23 (skill + MCP), #24 (AC-13) and #25 (AC-14), with
PR #26 opened through MCP. Evidence: [evidence/](evidence/README.md).

## 1. How did the custom skill change the workflow?

Before HW5, every TDD cycle started with the same long prompt: find the AC
in the PRD, write the test first, confirm it fails, commit it alone with the
right message, implement, run the checks, no AI trailer. Each of those rules
already existed in `CLAUDE.md` and `docs/TESTING.md`, but nothing made sure
Claude followed them in order, and it was easy to forget one when typing the
prompt.

`/tdd-ac AC-xx` turned that prompt into one command. Two real tasks were done
with it:

- **AC-13, transition history (v1).** Red `60bc1ea` (11 new tests; 20 failing
  in total, all because `history` did not exist yet) and green `9bdb4d7`.
  135 tests pass and domain coverage stayed at 100%.
- **AC-14, Worker failure and retry (v2).** Red `e609930`, green `4dbb276`
  and docs `4b4ac4f`. 158 tests pass, coverage 100%.

What became easier:

- **Starting a cycle.** One line instead of a paragraph, and the plan Claude
  shows at the start matches the steps of our TDD process.
- **Keeping the red → green history honest.** In both runs the red commit
  only touched `tests/` and the green commit only touched `src/`. The commit
  history is the evidence the course asks for, without any clean-up.
- **Reviewing the result.** The v2 report always has the same parts: commits,
  why each new test failed, which existing tests changed, every check, and
  design choices to review. In AC-14 that is how we saw that 5 of the 18 new
  tests were never red (they guard the states where `WORKER_FAIL` must still be
  refused), and why that is fine.

The most useful part was the **v1 → v2 iteration**, because the first run
showed exactly where v1 left things to chance (full table in
`.claude/skills/tdd-ac/CHANGELOG.md`):

| v1 gap seen in the AC-13 run                                                      | v2 fix                                                                  |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Only `npm test` was required; the other checks ran only because Claude chose to   | A fixed table of checks that run every time                             |
| `typecheck` passed only because `.next/types` was left over from earlier dev runs | Run `npx next typegen` first, so the result doesn't depend on leftovers |
| `format:check` failed on 17 untouched files (CRLF on Windows)                     | Check only changed files; report the pre-existing issue                 |
| Adding a field broke 9 existing tests; v1 didn't say what to do                   | Rule: update them in the red commit and list them                       |
| The plan and `TESTING.md` were left out of date until we asked                    | A docs-sync step for the plan and `TESTING.md`                          |

In the AC-14 run every one of these worked as intended: Claude looked for
whole-object assertions during preflight, checked formatting on its own files
only, ran `next typegen` before typecheck, and made the docs commit without a
follow-up prompt. The lesson is that a skill works best when each rule is
written as a concrete step or command, not left as a goal for Claude to
remember.

## 2. What did MCP enable that wasn't possible before?

We connected the GitHub MCP server (remote, `api.githubcopilot.com/mcp/`) with
`claude mcp add --scope project`, so the configuration lives in `.mcp.json`
and the whole team shares it. The token is read from the `GITHUB_PAT`
environment variable and never committed. Setup and troubleshooting are in
[MCP_SETUP.md](MCP_SETUP.md).

What it enabled:

- **GitHub work inside the Claude Code session.** In the demo, one prompt
  went from reading issue #23 (`issue_read`) to opening PR #26
  (`create_pull_request`) and commenting on the issue (`add_issue_comment`).
  Claude wrote the PR description from the issue's checklist and the files it
  found on the branch. Before, that meant switching to the browser or having
  the `gh` CLI installed and logged in.
- **Grounded context.** Claude reads the real issue text instead of our
  paraphrase of it, so the PR status list matched the issue exactly.
- **A shared, reproducible setup.** A teammate only needs their own token and
  one approval; the server definition comes with the repo.

What we learned setting it up:

- Project MCP servers need an explicit approval, and a terminal opened before
  the environment variable was set can't see the token. Both first showed up
  as "no servers" or "missing `GITHUB_PAT`"; both are now in the
  troubleshooting section.
- **Secrets can leak through tooling.** `claude mcp get github` prints the
  `Authorization` header with the token expanded, which put a token into a
  session log during setup. We revoked that token, issued a new one, and added
  a warning to the setup guide.
- **Login and commit identity are separate.** Being logged in to GitHub as one
  account does not decide who a commit is attributed to; git takes the author
  from its own `user.name` / `user.email`. We now set the commit identity per
  repository before the first commit.

## 3. What would we build next?

- **Hooks.** A `PreToolUse` hook on `git commit` that blocks
  `Co-Authored-By` trailers and checks the commit identity, plus a check that a
  `test(...)` red commit only touches `tests/` and a `feat(...)` green commit
  only touches `src/`. Today the skill asks for this; a hook would enforce it.
- **A reviewer sub-agent.** ClaudeX itself is a Worker → Reviewer loop, so a
  read-only sub-agent that reviews the green commit and the report against the
  AC before we look at it would mirror the product.
- **An `/open-pr` skill on top of MCP.** It would read the issue through MCP,
  run the checks, and open the PR with the description format and AI-usage
  section that `CLAUDE.md` requires, the steps we wrote by hand in the demo
  prompt.
- **Fix the CRLF problem at the source.** A `.gitattributes` with
  `* text=auto eol=lf` so `format:check` passes on Windows clones, and the
  skill no longer needs a workaround.
- **Skill v3 and the next AC.** Add the out-of-date `docs/ARCHITECTURE.md`
  check that the AC-14 run noticed, and a retry-cap AC as the next real task.
