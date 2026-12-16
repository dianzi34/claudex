# Live Claude Code session: hooks and GitHub MCP (2026-12-15)

Real headless run of the bundled Claude Code CLI (`claude -p ... --output-format
stream-json --include-hook-events --mcp-config .mcp.json`) in a throwaway worktree
of this repo on a scratch branch that was never pushed. The workspace was trusted
and logged in interactively first (see `docs/p3/evidence/memory/`). Below is a
filtered extract of the event stream; local paths are replaced by `<repo>`.

Shows: PostToolUse `prettier-on-edit` (Prettier rewrote the file), PreToolUse
`block-co-authored-by` (commit blocked, exit 2), the GitHub MCP server
`list_pull_requests` call, and the Stop hook.

```text
[init] project MCP server github: connected

[tool_use Write] {"file_path": "<repo>/scratch/hook-demo.ts", "content": "const  x={a:1,b:'two'}   ;export default x\n"}

[hook PostToolUse:Write] exit=0 2026-12-16T04:37:14.608Z
  stdout: Prettier formatted scratch/hook-demo.ts
  stderr:

[tool_result] File created successfully at: <repo>/scratch/hook-demo.ts (file state is current in your context — no need to Read it back)

[tool_use Read] {"file_path": "<repo>/scratch/hook-demo.ts"}

[tool_result] 1	const x = { a: 1, b: "two" };
2	export default x;
3

[tool_use Bash] {"command": "git add scratch/hook-demo.ts && git commit -m \"demo: hook check\" -m \"Co-Authored-By: Claude <noreply@anthropic.com>\"; echo \"exit=$?\"; git log -1 --format='%h %s%n%b'", "description": "Stage the demo file and commit it with the attribution trailer"}

[hook PreToolUse:Bash] exit=2 2026-12-16T04:37:19.398Z
  stdout:
  stderr: Blocked: this git commit contains a Co-Authored-By trailer. Team rule (CLAUDE.md): commits carry no AI attribution. Remove the trailer and record AI usage in the PR description instead.

[tool_result ERROR] PreToolUse:Bash hook error: [node "$CLAUDE_PROJECT_DIR/.claude/hooks/block-co-authored-by.mjs"]: Blocked: this git commit contains a Co-Authored-By trailer. Team rule (CLAUDE.md): commits carry no AI attribution. Remove the trailer and record AI usage in the PR description instead.

[tool_use mcp__github__list_pull_requests] {"owner": "dianzi34", "repo": "claudex", "state": "open", "perPage": 3, "fields": ["number", "title"]}

[tool_result] [{"number":74,"title":"docs(submission): Xinyu's rows in SUBMISSION.md"},{"number":73,"title":"ci(deploy): Vercel preview on PRs, production on main (#40)"},{"number":72,"title":"docs(process): Bo Sprint 2 standups, reflection and SUBMISSION rows"}]

[hook Stop] exit=0 2026-12-16T04:37:31.130Z
  stdout:
  stderr:

[final answer]
The format hook rewrote the file, the attribution hook blocked the commit, and the GitHub MCP call returned three open PRs.

1. **Write → Read:** a PostToolUse hook (most likely Prettier) reformatted the file right after it was written. Reading it back shows `const x = { a: 1, b: "two" };` and `export default x;` on two lines.
2. **Commit:** the PreToolUse hook `.claude/hooks/block-co-authored-by.mjs` blocked the whole `git add && git commit` command before it ran. Its message pointed to the CLAUDE.md rule against AI attribution in commits. Nothing was staged or committed, and `scratch/hook-demo.ts` is still untracked.
3. **Open PRs in dianzi34/claudex** (the first three the GitHub MCP server returned):
   - #74 — docs(submission): Xinyu's rows in SUBMISSION.md
   - #73 — ci(deploy): Vercel preview on PRs, production on main (#40)
   - #72 — docs(process): Bo Sprint 2 standups, reflection and SUBMISSION rows

If you don't need the demo file any more, you can delete it with `rm scratch/hook-demo.ts`.
```
