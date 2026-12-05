# GitHub MCP server — setup

ClaudeX uses the GitHub MCP server so Claude Code can read issues and open
pull requests itself, as part of the issue → branch → PR workflow in
`CLAUDE.md`. The server is configured for the whole project in
[`.mcp.json`](../../.mcp.json), so a teammate only has to supply their own
token.

## What it enables

Without it, Claude Code can only reach GitHub through the `gh` CLI, which has
to be installed and logged in on every machine (it was not installed on the
machine used for HW5). With the MCP server, Claude Code gets GitHub tools
directly — for example reading an issue, listing pull requests, creating a
pull request and commenting — and can chain them with the `/tdd-ac` skill:
read the issue → implement the AC → open the PR.

## Configuration

The server was added with the Claude Code CLI, using project scope so the
entry is written to `.mcp.json` and committed:

```powershell
claude mcp add --transport http --scope project github https://api.githubcopilot.com/mcp/ -H 'Authorization: Bearer ${GITHUB_PAT}'
```

The header is in single quotes on purpose: PowerShell does not expand it, so
`.mcp.json` stores the placeholder `${GITHUB_PAT}`, not the token. Claude Code
expands it from the environment when it starts the server. Resulting file:

```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ${GITHUB_PAT}"
      }
    }
  }
}
```

No token is ever committed.

## Reproduce on another machine

1. **Create a token.** Either a fine-grained personal access token for
   `dianzi34/claudex` with read/write access to Issues, Pull requests and
   Contents (https://github.com/settings/personal-access-tokens/new), or, if
   the GitHub CLI is logged in, reuse its token (`gh auth token`).
2. **Put it in a user environment variable** named `GITHUB_PAT` (PowerShell):

   ```powershell
   [Environment]::SetEnvironmentVariable("GITHUB_PAT", (gh auth token), "User")
   ```

   Replace `(gh auth token)` with your token in quotes if you created one in
   step 1. Do not paste the token into chat or into any committed file.

3. **Restart Claude Code** (the desktop app or the terminal) so it inherits
   the new variable.
4. **Approve the project server.** On the first session in the repo, Claude
   Code asks whether to use the servers from `.mcp.json`; approve `github`.
5. **Verify:**

   ```powershell
   claude mcp list
   ```

   `github` should show as `✓ Connected`. Inside a session, `/mcp` lists it
   and its tools.

   **Do not run `claude mcp get github` for screenshots or logs:** it prints
   the `Authorization` header with the token expanded. If that happens,
   revoke the token and create a new one.

## Troubleshooting

- **Authentication failed / 401:** `GITHUB_PAT` is empty in the process that
  started Claude Code (restart it), or the token lacks access to the repo.
- **The remote server is not available for the account:** use the local Docker
  server instead (Docker Desktop must be running), configured the same way
  with the token passed through the environment:

  ```powershell
  claude mcp add --scope project github -e 'GITHUB_PERSONAL_ACCESS_TOKEN=${GITHUB_PAT}' -- docker run -i --rm -e GITHUB_PERSONAL_ACCESS_TOKEN ghcr.io/github/github-mcp-server
  ```

## Demonstration

Task: open the HW5 pull request from issue #17, using only the GitHub MCP
server for GitHub (no `gh`, no browser). It ran in a Claude Code session
started in the repo after the server was approved.

| Step | How                                                          | Result                                                                                                                           |
| ---- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 1    | MCP `issue_read` (method `get`, issue #17)                   | Claude read the 7-item checklist and compared it with the files on `chore/17-hw5-skill-mcp`                                      |
| 2    | `git push -u origin chore/17-hw5-skill-mcp` (approved by me) | branch published; the only step that used git                                                                                    |
| 3    | MCP `create_pull_request`                                    | [PR #20](https://github.com/dianzi34/claudex/pull/20) into `main`, with the file list, secrets note, status and AI-usage section |
| 4    | MCP `add_issue_comment`                                      | [comment on #17](https://github.com/dianzi34/claudex/issues/17#issuecomment-7432433108) linking the PR and what is still open    |

What this showed: one prompt took the task from "read the issue" to "PR open
and the issue updated", and Claude chose what to put in the PR from the
issue's checklist and the files it found. Before MCP, the same flow needed the
`gh` CLI installed and logged in on the machine, or manual work in the
browser.

Evidence (screenshots of `claude mcp list` showing `✓ Connected`, the
approval prompt, and the MCP tool calls) is in [evidence/](evidence/).
