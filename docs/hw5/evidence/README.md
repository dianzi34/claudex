# HW5 evidence

Screenshots taken during the real runs on 2026-12-04. No token appears in any
of them; one terminal screenshot was cropped to remove the local user folder.

## Part 1 — `/tdd-ac` skill

### Task 1: AC-13 transition history, skill v1 (issue #18)

| File                                                              | Shows                                                                                                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `p1-task1-v1-01-invoke-tdd-ac-AC-13.png`                          | `/tdd-ac AC-13` typed; "已运行 Skill /tdd-ac"; Claude restates the AC and lays out the v1 steps                           |
| `p1-task1-v1-02-red-update-existing-tests.png`                    | Claude decides on its own to update whole-workflow `toEqual` assertions in the red commit (v1 said nothing about this)    |
| `p1-task1-v1-03-red-check-failure-reason.png`                     | Claude notices two failure-path tests would pass vacuously and adds preconditions                                         |
| `p1-task1-v1-04-green-and-checks.png`                             | Red committed (`f887258`), green implemented, typecheck fails on `layout.tsx`, format check fails on untouched CRLF files |
| `p1-task1-v1-05-red-and-green-committed.png`                      | Green committed; summary begins                                                                                           |
| `p1-task1-v1-06-report-commits-and-typecheck-format-failures.png` | Final v1 report: commits, the 10 updated existing tests, `typecheck` and `format:check` reported as failing               |
| `p1-task1-v1-07-report-asks-to-update-plan.png`                   | v1 did not sync the docs: Claude asks whether to update the plan, and it takes a follow-up prompt                         |

Screenshots 02, 04, 06 and 07 are the problems that drove the v2 changes
(see `.claude/skills/tdd-ac/CHANGELOG.md`).

### Task 2: AC-14 Worker failure and retry, skill v2 (issue #19)

| File                                              | Shows                                                                                                                                  |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `p1-task2-v2-01-invoke-preflight-red.png`         | `/tdd-ac AC-14`; v2 plan with Preflight, Red, Green, checks, docs; red committed with "11 tests fail because the behaviour is missing" |
| `p1-task2-v2-02-green-then-checks-and-docs.png`   | Green done; checks running; docs commit next, without being asked                                                                      |
| `p1-task2-v2-03-report-commits-red-reasons.png`   | Report: red / green / docs commits, which tests failed and why, 6 tests that were not red, the existing test updated in red            |
| `p1-task2-v2-04-report-checks-design-choices.png` | Every check (coverage, lint, typecheck after `next typegen`, imports, Prettier) and the design choices to review                       |

## Part 2 — GitHub MCP

| File                                            | Shows                                                                                                            |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `p2-mcp-01-troubleshoot-missing-GITHUB_PAT.png` | `/mcp` warning when the terminal was opened before `GITHUB_PAT` was set (see Troubleshooting in the setup guide) |
| `p2-mcp-02-list-pending-approval.png`           | `claude mcp list`: `github` found in `.mcp.json`, pending approval                                               |
| `p2-mcp-03-approve-server-prompt.png`           | "New MCP server found in this project: github" — approved with "Use this MCP server"                             |
| `p2-mcp-04-list-connected.png`                  | `claude mcp list` after approval: `github: https://api.githubcopilot.com/mcp/ (HTTP) - ✓ Connected`              |
| `p2-mcp-05-demo-issue-read.png`                 | Demo session: GitHub MCP tools loaded, `github: Get issue details` for #17                                       |
| `p2-mcp-06-demo-create-pr-and-comment.png`      | "Pull request created successfully" widget from the GitHub MCP server, then the issue comment                    |
| `p2-mcp-07-demo-report-tools-used.png`          | The three MCP tools used, and that only `git push` went through git                                              |
