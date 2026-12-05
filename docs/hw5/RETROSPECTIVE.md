# HW5 Retrospective — custom skill and MCP

Project: ClaudeX, a pure-domain workflow state machine (Next.js + TypeScript,
strict TDD). HW5 added a custom skill, `/tdd-ac`, and the GitHub MCP server.
Work is tracked in issue #17 (skill + MCP), #18 (AC-13) and #19 (AC-14), with
PR #20 opened through MCP. Evidence: [evidence/](evidence/README.md).

## 1. How did the custom skill change the workflow?

Before HW5, every TDD cycle started with the same long prompt: find the AC
in the PRD, write the test first, confirm it fails, commit it alone with the
right message, implement, run the checks, no AI trailer. Each of those rules
already existed in `CLAUDE.md` and `docs/TESTING.md`, but nothing made sure
Claude followed them in order, and it was easy for us to forget one when
typing the prompt.

`/tdd-ac AC-xx` turned that prompt into one command. Two real tasks were done
with it:

- **AC-13, transition history (v1).** Claude produced a clean red commit
  (`f887258`, 8 failing tests) and green commit (`32dc100`). All 132 tests pass
  and domain coverage stayed at 100%.
- **AC-14, Worker failure and retry (v2).** Red (`a926c70`), green
  (`376a7d1`) and a docs commit (`e91ff46`). 154 tests pass, coverage 100%.

What became easier:

- **Starting a cycle.** One line instead of a paragraph, and the plan Claude
  shows at the start matches the steps of our TDD process.
- **Keeping the red → green history honest.** The skill's rules (no
  implementation in red, no tests in green, no history rewrites) were followed
  in both runs. The commit history is now the evidence the course asks for,
  without any clean-up afterwards.
- **Reviewing the result.** The v2 report always has the same parts: commits,
  why each new test failed, which existing tests changed, every check, and
  design choices to review. In AC-14 that is how we noticed that 6 of the 17
  new tests were never red, and why that was fine.

The most useful part was the **v1 → v2 iteration**, because the first run
showed exactly where v1 left things to chance (full table in
`.claude/skills/tdd-ac/CHANGELOG.md`):

| v1 problem seen in the AC-13 run                                         | v2 fix                                                  |
| ------------------------------------------------------------------------ | ------------------------------------------------------- |
| Only `npm test` was required; other checks depended on Claude's judgment | A fixed table of checks that run every time             |
| `typecheck` "failed" on `layout.tsx` (missing Next.js route types)       | Run `npx next typegen` first                            |
| `format:check` failed on 16 untouched files (CRLF on Windows)            | Check only changed files; report the pre-existing issue |
| Adding a field broke 10 existing tests; v1 didn't say what to do         | Rule: update them in the red commit and list them       |
| The plan doc was not updated until we asked                              | A docs-sync step for the plan and `TESTING.md`          |

In the AC-14 run every one of these worked as intended. In particular the
docs commit happened without a follow-up prompt. One small slip remained: v2
says to format-check only changed files, but Claude passed a whole directory
and reported two untouched files. The lesson is that a skill works best when
each rule is written as a concrete command, not as a goal.

## 2. What did MCP enable that wasn't possible before?

We connected the GitHub MCP server (remote, `api.githubcopilot.com/mcp/`) with
`claude mcp add --scope project`, so the configuration lives in `.mcp.json`
and the whole team shares it. The token is read from the `GITHUB_PAT`
environment variable and never committed. Setup and troubleshooting are in
[MCP_SETUP.md](MCP_SETUP.md).

What it enabled:

- **GitHub work inside the Claude Code session.** In the demo, one prompt
  went from reading issue #17 (`issue_read`) to opening PR #20
  (`create_pull_request`) and commenting on the issue (`add_issue_comment`).
  Claude wrote the PR description from the issue's checklist and the files it
  found on the branch. Before, that meant switching to the browser or having
  the `gh` CLI installed and logged in, which it wasn't on this machine at the
  start of HW5.
- **Grounded context.** Claude reads the real issue text instead of our
  paraphrase of it, so the PR status list matched the issue exactly.
- **A shared, reproducible setup.** A teammate only needs their own token and
  one approval; the server definition comes with the repo.

What we learned setting it up:

- Project MCP servers need an explicit approval, and a terminal opened before
  the environment variable was set can't see the token. Both showed up as
  "no servers" or "missing `GITHUB_PAT`" before we understood them; both are
  now in the troubleshooting section.
- **Secrets can leak through tooling.** `claude mcp get github` prints the
  `Authorization` header with the token expanded, and that put a token into a
  session log. We added a warning to the setup guide, and the token is to be
  revoked and replaced before submission (待补: confirm once done). Any tool that touches credentials needs the same care as the
  code.

## 3. What would we build next?

- **Hooks.** A `PreToolUse` hook on `git commit` that blocks
  `Co-Authored-By` trailers, and a check that a `test(...)` red commit only
  touches `tests/` and a `feat(...)` green commit only touches `src/`. Today
  the skill asks for this; a hook would enforce it.
- **A reviewer sub-agent.** ClaudeX itself is a Worker → Reviewer loop, so a
  read-only sub-agent that reviews the green commit against the AC, and the
  report, before we look at it would mirror the product and catch issues like
  the vacuous tests found in AC-13.
- **An `/open-pr` skill on top of MCP.** It would read the issue through MCP,
  run the checks, and open the PR with the description format and AI-usage
  section that `CLAUDE.md` requires, the steps we wrote by hand in the demo
  prompt.
- **Fix the CRLF problem at the source.** A `.gitattributes` with
  `* text=auto eol=lf` so `format:check` passes on Windows clones, and the
  skill no longer needs a workaround.
- **Skill v3.** Turn the remaining loose rules into commands (for example the
  exact Prettier call over `git diff --name-only`), and add a retry-cap AC as
  the next real task.
