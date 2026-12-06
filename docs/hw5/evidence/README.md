# HW5 evidence

Screenshots from the real runs. No token or personal path appears in any of
them.

## Part 1 — `/tdd-ac` skill

### Task 1: AC-13 transition history, skill v1 (issue #24)

| File                                                 | Shows                                                                                                                                                                |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `p1-task1-v1-01-invoke-tdd-ac-AC-13.png`             | `/tdd-ac AC-13` typed; Claude restates the AC and lays out the v1 steps                                                                                              |
| `p1-task1-v1-02-red-update-existing-assertions.png`  | Claude finds existing whole-workflow `toEqual` assertions that `history` breaks and decides on its own to update them in the red commit (v1 said nothing about this) |
| `p1-task1-v1-03-red-commit.png`                      | Red commit: the new `transition-history.test.ts` plus the updated AC-03..AC-10 assertions                                                                            |
| `p1-task1-v1-04-green-commit.png`                    | Green commit: only `src/domain/workflow`                                                                                                                             |
| `p1-task1-v1-05-report-format-check-and-commits.png` | `format:check` flags 17 untouched files (CRLF); report with red `60bc1ea` (20 failures, all the missing `history`) and green `9bdb4d7`                               |
| `p1-task1-v1-06-report-docs-not-updated.png`         | The 9 existing tests changed in red; the plan and `TESTING.md` are left out of date as "a separate docs change"                                                      |

Screenshots 02, 05 and 06 show the gaps that drove the v2 changes (see
`.claude/skills/tdd-ac/CHANGELOG.md`). The docs were updated afterwards in
`c14b641`, only after a follow-up prompt.

### Task 2: AC-14 Worker failure and retry, skill v2 (issue #25)

| File                                                         | Shows                                                                                                                                                                           |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `p1-task2-v2-01-invoke-preflight-plan.png`                   | `/tdd-ac AC-14`; the v2 plan: Preflight, Red, Green, all checks, docs sync                                                                                                      |
| `p1-task2-v2-02-preflight-finds-whole-object-assertions.png` | Preflight checks the branch and reads the code; Claude looks for whole-object assertions before writing tests (v2 §1 step 3)                                                    |
| `p1-task2-v2-03-red-only-new-tests-fail.png`                 | "Only the 13 new AC-14 tests fail"; red commit with only test files                                                                                                             |
| `p1-task2-v2-04-green-commit.png`                            | Green implementation committed; Prettier's line-ending touch on `index.ts` checked and explained                                                                                |
| `p1-task2-v2-05-report-red-reasons-and-existing-test.png`    | Report: red `e609930`, green `4dbb276`, docs `4b4ac4f` (made without being asked); why the 13 tests failed, the 5 that were never red, and the one existing test updated in red |
| `p1-task2-v2-06-report-checks-table.png`                     | Every check: coverage 158/158 and 100%, lint, `next typegen` + typecheck, Prettier on changed files only, domain imports                                                        |
| `p1-task2-v2-07-report-design-choices.png`                   | Design choices to review, and an out-of-scope note left alone                                                                                                                   |

## Part 2 — GitHub MCP

### Setup

Screenshots 01–03 were taken when the server was first added (2026-12-04);
04 was taken on 2026-12-05, after the demo. The server definition in
`.mcp.json` is the same throughout.

| File                                             | Shows                                                                                               |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `p2-mcp-setup-01-list-pending-approval.png`      | `claude mcp list`: `github` found in `.mcp.json`, pending approval                                  |
| `p2-mcp-setup-02-approve-server-prompt.png`      | "New MCP server found in this project: github", approved with "Use this MCP server"                 |
| `p2-mcp-setup-03-list-connected.png`             | `claude mcp list` after approval: `github: https://api.githubcopilot.com/mcp/ (HTTP) - ✓ Connected` |
| `p2-mcp-setup-04-list-connected-during-redo.png` | `claude mcp list` on 2026-12-05: `github` still `✓ Connected` with the current token                |

### Demonstration (PR #26)

| File                                            | Shows                                                                                                                                                                  |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `p2-mcp-demo-01-push-create-pr-and-comment.png` | Branch pushed with git, then "Pull request created successfully" from the GitHub MCP server, then the issue comment tool                                               |
| `p2-mcp-demo-02-report-tools-used.png`          | PR #26 and the comment on #23; the three MCP tools used (`issue_read`, `create_pull_request`, `add_issue_comment`); the pre-checks, including `user.name` = `dianzi34` |
| `p2-mcp-demo-03-report-issue-checklist.png`     | Where #23's checklist stood at that point                                                                                                                              |
