# HW5 evidence — Bo (`/review-pr` + GitHub MCP)

Screenshots and session exports from the real runs. Local paths and session
ids are blacked out in the images and replaced with `<scratchpad>` /
`<local-path>` in the exports. No token appears anywhere.

## Part 1 — `/review-pr` skill

### Task 1: PR #27 (AC-13), skill v1

| File                                 | Shows                                                                                                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `skill-v1-3-run-worktree-denied.png` | v1 reads the PR with `gh pr view` / `gh pr diff`; its `git worktree add` to re-run the red commit is **denied** (the main reason for v2 §2)                                                 |
| `skill-v1-4-checks-and-draft.png`    | Checks on the current checkout only (158 passed, typecheck ok), then the start of the draft                                                                                                 |
| `skill-v1-1-draft.png`               | Second `/review-pr 27`: Claude re-checks the head and repeats the draft. It ends with a `<human>` placeholder and lists the red/green runs, coverage and `format:check` under "Not checked" |
| `skill-v1-2-draft-expanded.png`      | The same draft in the detailed transcript view                                                                                                                                              |
| `skill-v1-5-posted.png`              | "post it, signed by Bo Pang" → `gh pr comment 27 --body-file …` → comment URL                                                                                                               |
| `hw5-skill-v1-pr27.txt`              | Full `/export` of the v1 session                                                                                                                                                            |

Posted: <https://github.com/dianzi34/claudex/pull/27#issuecomment-7467849164>

### Task 2: PR #28 (AC-14), skill v2

| File                                    | Shows                                                                                                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `skill-v2-1-draft.png`                  | v2 draft: TDD history table (base 135 passed, red `e609930` 13 failed / 145 passed, green `4dbb276` 158 passed), checks at head with 100% coverage, nits |
| `skill-v2-2-posted-comment-top.jpg`     | The posted comment on GitHub, by `suprcp`: title and verdict                                                                                             |
| `skill-v2-3-posted-comment-signoff.jpg` | The end of the posted comment: nits, "Not checked", "findings checked by Bo Pang"                                                                        |
| `hw5-skill-v2-pr28.txt`                 | Full `/export` of the v2 session: `Called github 5 times` (reading the PR through MCP), the approval line, `called github` for the post, and the URL     |

Posted: <https://github.com/dianzi34/claudex/pull/28#issuecomment-7475410964>

What changed from v1 to v2 and why:
[CHANGELOG.md](../../../../.claude/skills/review-pr/CHANGELOG.md).

## Part 2 — GitHub MCP

| File                             | Shows                                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `mcp-1-list-connected.png`       | `claude mcp list`: `github: https://api.githubcopilot.com/mcp/ (HTTP) - ✔ Connected` (a connector id line is blacked out) |
| `mcp-2-first-session-failed.png` | `/mcp` in a session started before `GITHUB_PAT` was set: `✘ github` (see the troubleshooting table)                       |
| `mcp-3-mcp-dialog-47-tools.png`  | `/mcp` after restarting Claude Code: `✔ github  47 tools` under User MCPs                                                 |

The demo task (the #28 review read and posted through MCP) is covered by
`hw5-skill-v2-pr28.txt` and the two posted-comment screenshots above. Setup
steps: [MCP_SETUP_MACOS.md](../../MCP_SETUP_MACOS.md).

Not captured: the terminal at the moment `claude mcp add` was run. The
resulting config entry (placeholder only) is shown in the setup doc §2.
