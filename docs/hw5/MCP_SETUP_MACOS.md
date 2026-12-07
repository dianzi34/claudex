# GitHub MCP server — macOS setup and `/review-pr` demo (Bo)

This is the macOS / zsh version of [MCP_SETUP.md](MCP_SETUP.md), which was
written for Windows / PowerShell. It is the same GitHub remote MCP server, but
it is added at **user** scope. It is used by the `/review-pr` skill
(`.claude/skills/review-pr/`) to read a pull request and post the review after
a human approves it.

Tested with Claude Code 2.1.337, gh 2.101.0, macOS 15, zsh, in Terminal.app.

## What it enables

Before MCP, `/review-pr` v1 reached GitHub only through ad-hoc `gh pr view …
--jq` and `gh pr diff` commands. Commands outside the permission allow list
(`gh pr diff`, `gh pr comment`) each stopped for a prompt, and the shape of
the data depended on the `jq` filter Claude wrote that run. With the MCP
server, v2 reads the PR through typed tools (`pull_request_read` with
`get`, `get_commits`, `get_files`, `get_reviews`, `get_comments`) and posts
with `add_issue_comment`. See the
[skill CHANGELOG](../../.claude/skills/review-pr/CHANGELOG.md), last row but one.

## 1. Token in an environment variable

Add one line to `~/.zshrc`, which reuses the GitHub CLI's login:

```bash
export GITHUB_PAT="$(gh auth token)"
```

Then open a new terminal tab, or run `source ~/.zshrc`.

Why the `gh` token and not a fine-grained PAT: `dianzi34/claudex` belongs to
another personal account. A fine-grained PAT created by a collaborator
couldn't write to it (creating an issue and pushing both returned 403), so we
used the OAuth token from `gh auth login -h github.com -p https -w`. A
classic PAT with the `repo` scope also works. Put it in the same variable
instead of `$(gh auth token)`.

Never paste the token into chat, a committed file or a screenshot.

## 2. Add the server

```bash
claude mcp add --transport http --scope user github https://api.githubcopilot.com/mcp/ --header 'Authorization: Bearer ${GITHUB_PAT}'
```

- **Single quotes matter.** In double quotes zsh would expand `${GITHUB_PAT}`
  and write the real token into the config. In single quotes, the config
  stores the placeholder, and Claude Code expands it from the environment when
  it starts the server.
- **User scope** writes to `~/.claude.json`, so the server works in every
  repo on this machine. The project's committed `.mcp.json` already defines the
  same `github` server for teammates. If you'd rather use that, skip this
  step and approve the project server when Claude Code asks.

Resulting entry (checked, the token is not stored):

```json
"github": {
  "type": "http",
  "url": "https://api.githubcopilot.com/mcp/",
  "headers": {
    "Authorization": "Bearer ${GITHUB_PAT}"
  }
}
```

## 3. Verify

```bash
claude mcp list
```

`github: https://api.githubcopilot.com/mcp/ (HTTP) - ✔ Connected`

Then **quit and restart Claude Code from that same terminal tab** (`/exit`,
then `claude` in the repo). In the session, `/mcp` should show
`✔ github  47 tools` under User MCPs.

**Do not run `claude mcp get github`.** It prints the header with the token
expanded. If you do, revoke it: for the `gh` token, run `gh auth logout` and
`gh auth login` again, then revoke the old "GitHub CLI" grant under GitHub
Settings → Applications. For a PAT, delete it and create a new one.

## Troubleshooting

| Symptom                                                          | Cause and fix                                                                                                                                                                                                                             |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude mcp list` says Connected, but `/mcp` shows `✘ github`    | The Claude Code session was started before `GITHUB_PAT` existed, so it sent `Bearer ` with an empty token. Exit and start `claude` again from a tab where `echo ${GITHUB_PAT:+set}` prints `set`. This happened on the first try.         |
| Works in Terminal but not in the Claude desktop app              | Apps started from the Dock don't read `~/.zshrc`. Start Claude Code from a terminal, or set the variable for GUI apps (`launchctl setenv GITHUB_PAT "$(gh auth token)"`, then restart the app; repeat after each reboot or token change). |
| 401 / 403 from a tool call                                       | The token is empty, expired or lacks access to `dianzi34/claudex`. Check with `gh auth status` and `gh repo view dianzi34/claudex`.                                                                                                       |
| Transient `API Error: Connection lost mid-response` during a run | This is a network error, not an MCP error. Check that nothing was half-done, e.g. that no comment was posted (`gh pr view <n> --json comments`), then type `continue`.                                                                    |

## Demonstration: `/review-pr 28` (skill v2)

Task: a post-merge C.L.E.A.R. review of
[PR #28](https://github.com/dianzi34/claudex/pull/28) (AC-14). GitHub was
read and written only through the MCP server, and the comment was posted only
after a human approved it.

| Step | How                                                                                                | Result                                                                                                                  |
| ---- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1    | MCP `pull_request_read` (`get`, `get_commits`, `get_files`, `get_reviews`, `get_comments`)         | PR body, 4 commits, 8 changed files, and no reviews: the PR was merged 5 minutes after it was opened                    |
| 2    | MCP `issue_read` on the linked issue                                                               | The AC-14 scope the PR claims to close                                                                                  |
| 3    | Local, read-only: `git archive` each commit into the scratchpad and run `vitest` there             | base 135 passed · red `e609930` 13 failed / 145 passed · green `4dbb276` 158 passed · head 158 passed, 100% coverage    |
| 4    | Draft shown in the session. Bo compared it with a separate run of the same commits and approved it | "Post it, signed by Bo Pang. Use the GitHub MCP server to post the comment."                                            |
| 5    | MCP `add_issue_comment`                                                                            | [review comment on #28](https://github.com/dianzi34/claudex/pull/28#issuecomment-7475410964), exactly the approved text |

What MCP changed: steps 1, 2 and 5 needed no `gh` commands, no `jq` filters
and no ad-hoc `gh pr diff` / `gh pr comment` calls. Claude chose which PR
tools to call from the skill's §1. The write in step 5 happened only after
the human approved the text in chat.

The v1 run on [PR #27](https://github.com/dianzi34/claudex/pull/27) used `gh`
for the same steps, for comparison.

## Evidence

All in [evidence/bo/](evidence/bo/README.md), with local paths redacted:

- `mcp-1-list-connected.png`: `claude mcp list` showing `github … ✔ Connected`
- `mcp-2-first-session-failed.png`: `/mcp` in the first session showing
  `✘ github` (the restart problem above)
- `mcp-3-mcp-dialog-47-tools.png`: `/mcp` after the restart showing
  `✔ github  47 tools`
- `skill-v2-1-draft.png`, `skill-v2-2-posted-comment-top.jpg`,
  `skill-v2-3-posted-comment-signoff.jpg`: the #28 draft and the posted
  comment
- `hw5-skill-v2-pr28.txt`: the session export, with `Called github 5 times`
  for reading and `called github` for the post

Not captured: the terminal at the moment `claude mcp add` was run. The
resulting config entry is shown in §2.
