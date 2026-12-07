# /review-pr — changelog

The v1 file is kept as [versions/SKILL.v1.md](versions/SKILL.v1.md). The
current skill is [SKILL.md](SKILL.md).

## v2 — after the first real run (PR #27, AC-13)

v1 was used on its first real task: a post-merge review of PR #27 (AC-13,
transition history, written by Xinyu with `/tdd-ac`). It produced a useful
review that was posted after Bo approved it
([comment](https://github.com/dianzi34/claudex/pull/27#issuecomment-7467849164)).
It found a stale line in `docs/ARCHITECTURE.md`, two tests that can never fail,
and a merge that widened the branch's scope. The same run also showed where v1
left the most important check to chance. Each v2 change comes from one of these
observations.

| What happened in the PR #27 run                                                                                                                                                                                                                                   | What v2 changes                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1 told Claude to check the red → green order but not how to _run_ a past commit. Claude tried `git worktree add`, the permission was denied, and the core of **E — Evidence** ended up under "Not checked". The PR's claim of "20 failing" was never reproduced. | New §2: a read-only recipe that exports each red / green commit with `git archive` into the scratchpad and runs its tests there. No worktree, no checkout. It also forbids `git stash`, `git worktree` and `git checkout`. |
| Coverage was "not checked": the coverage run printed no per-file table.                                                                                                                                                                                           | §3 gives the exact command (`--coverage.reporter=text`) and explains why `index.ts` and `types.ts` show 0 of 0.                                                                                                            |
| `format:check` was skipped, and the set of checks depended on the run.                                                                                                                                                                                            | §3 is a fixed table of checks that run on every review: tests + coverage, typegen + typecheck, lint, Prettier on changed files, domain imports.                                                                            |
| The draft ended with a `<human>` placeholder, and Bo had to supply the name when approving.                                                                                                                                                                       | §5 takes the name from `git config user.name` and confirms it if it looks like a login.                                                                                                                                    |
| `/review-pr 27` was invoked a second time on the same PR. Claude re-checked the PR head on its own and repeated the same draft, but nothing in v1 said to do that.                                                                                                | Rules: reuse the earlier draft if the PR head has not changed.                                                                                                                                                             |
| All GitHub access went through ad-hoc `gh … --jq` and `gh pr diff` commands; the ones outside the allow list (e.g. `gh pr diff`, `gh pr comment`) each needed a permission prompt.                                                                                | §1 and §6 use the GitHub MCP server's pull-request and comment tools when it is connected, and fall back to `gh` if it is not.                                                                                             |
| The draft's only test evidence was "158 tests pass on the current branch".                                                                                                                                                                                        | §5 adds a **TDD history** table (one row per commit) and a **Checks at head** line, so the reader can see the red → green proof in the review itself.                                                                      |

## v1 — first version (4d76bbd)

Read the PR with `gh`, check the five C.L.E.A.R. letters made concrete for
ClaudeX, draft a review with a verdict, a finding per letter, must-fix / nits /
not checked, and post with `gh pr comment` only after the human approves.
