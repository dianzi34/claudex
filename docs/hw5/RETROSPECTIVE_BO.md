# HW5 Retrospective — `/review-pr` and GitHub MCP (Bo)

Project: ClaudeX, a pure-domain workflow state machine (Next.js + TypeScript,
strict TDD). Xinyu's HW5 skill, `/tdd-ac`, **writes** one acceptance
criterion at a time. My skill, `/review-pr`, **reviews** the resulting pull
request with the course C.L.E.A.R. framework, and a human signs off before
anything is posted. Together they form the writer/reviewer pattern that P3
asks for. Tracking: issue #29. Skill: `.claude/skills/review-pr/` (v1 in
`versions/`, reasons for each change in `CHANGELOG.md`). MCP setup and demo:
[MCP_SETUP_MACOS.md](MCP_SETUP_MACOS.md).

## 1. How did the custom skill change my workflow?

Before HW5, my reviews of Xinyu's PRs (#3, #14) were ad hoc. I read the diff,
ran the tests and wrote down whatever I noticed, and what I checked depended
on that day. Re-running each red and green commit on its own happened only
once, as a separate manual step for the HW4 write-up. It was not part of the
review, so "the test was committed first and really failed" went unchecked
when the review was written.

`/review-pr <n>` turned that into a fixed procedure:

- **One review shape.** Every review has the same five letters, each with a
  finding and a file, line or commit as evidence. It also has a verdict,
  "must fix", "nits" and, most importantly, **"Not checked" with a reason**.
  That last section stopped the review from quietly implying that something
  passed when nobody looked.
- **The project's rules, made concrete.** C.L.E.A.R. is generic. The skill
  says what each letter means in this repo: plan §6 file layout and AC ids in
  test names (C), the plan §1 table and the event-before-payload check order
  (L), red/green commits and fake-red patterns like `toThrow(undefined)` (E),
  no `next`/`react`/`node:` in `src/domain/` (A), no `Co-Authored-By`
  trailers and no secrets in evidence (R).
- **The human stays in the loop.** The skill never posts without approval
  and posts exactly the approved text. In both runs I read the draft, compared
  the numbers with a separate run, fixed the sign-off name and only then said
  "post it".

**Two real tasks:**

| Run | PR                                  | What the review found                                                                                                                                                                                                                                                                                                                                                  |
| --- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1  | #27, AC-13 transition history       | A stale line in `docs/ARCHITECTURE.md`, two tests that can never fail, and a merge that widened the branch's scope. But the red → green order ended up under "Not checked".                                                                                                                                                                                            |
| v2  | #28, AC-14 Worker failure and retry | Every commit re-run on its own: base 135 passed, red `e609930` 13 failed / 145 passed (tests only), green `4dbb276` 158 passed (src only), head 158 passed with 100% coverage. All of it matched the PR's own claims. Nits: an out-of-date base branch in the PR body, a missing check-order case, and the PR was merged 5 minutes after it was opened with no review. |

**Why v2 exists.** v1 told Claude _what_ to check about the TDD history but
not _how_ to run an old commit. Claude tried `git worktree add`, the
permission was denied, and the most important check for a TDD course became
"Not checked". The v1 output was honest about that gap, which is the only
reason I noticed it. v2 adds a read-only recipe: `git archive <sha>` into the
scratchpad, link `node_modules`, run `vitest`. It doesn't need a worktree or a
checkout. It also fixes the set of checks at the PR head (coverage with
`--coverage.reporter=text`, typegen + typecheck, lint, Prettier, domain
imports), takes the sign-off name from git config, and switches GitHub access
to MCP. Every change in the CHANGELOG traces back to something that went
wrong or was slow in the #27 run.

**What became easier:** verifying a TDD history went from "trust the PR
description" to a table of real numbers in the comment. A review now
takes one command plus my reading time. And reviews are comparable: #27 and #28 can be read side by side.

**What it did not fix:** both reviews were **post-merge**. #27 and #28 were
merged before I reviewed them, so the skill found problems but couldn't stop
them landing. That is a process gap, not a skill gap, and it is the first
thing to fix in P3 (see §3).

## 2. What did MCP enable that wasn't possible before?

I connected the GitHub remote MCP server with
`claude mcp add --transport http --scope user github …`. The token is kept
in an environment variable, so the config only stores `${GITHUB_PAT}`.

- **Typed PR access instead of hand-written `gh … --jq`.** In v1 every PR
  read was a shell command Claude composed on the spot, and the shape of the
  data depended on the `jq` filter it wrote. Commands outside the allow list
  (`gh pr diff`, `gh pr comment`) each stopped for a permission prompt. In v2
  the same data came from `pull_request_read` (`get`, `get_commits`,
  `get_files`, `get_reviews`, `get_comments`) and `issue_read`. That
  included the fact that #28 had **zero reviews**, which became a finding.
- **A complete loop inside one session.** The #28 run went: read the PR and
  its issue through MCP → verify each commit locally → show the draft → wait
  for my approval → post with `add_issue_comment`
  ([comment](https://github.com/dianzi34/claudex/pull/28#issuecomment-7475410964)).
  The only write to GitHub came after the human step.
- **A reusable building block.** Because the skill names MCP tools rather
  than shell incantations, the same steps will work for a reviewer sub-agent
  or a CI job in P3.

Honest limits: the setup cost more time than the skill change. The first
session showed `✘ github` because Claude Code was started before
`GITHUB_PAT` existed. GUI apps don't read `~/.zshrc`. A fine-grained PAT
couldn't write to a repo owned by another personal account. And
`claude mcp get github` prints the expanded token, so it must never be
screenshotted. All of this is now in the setup doc's troubleshooting table.
The local TDD verification still uses the shell. MCP doesn't replace `git`
and `vitest`; it replaces the GitHub half.

## 3. What would I build next?

1. **Review before merge, enforced.** Turn on branch protection on `main`
   requiring one approving review, so `/tdd-ac` PRs wait for `/review-pr`
   plus a human, instead of being merged in five minutes.
2. **Hooks (P3 needs ≥ 2).**
   - A `PreToolUse` hook that blocks any `git commit` whose message contains
     `Co-Authored-By`. Today that rule lives only in text, in `CLAUDE.md` and
     the skill.
   - A `PreToolUse` hook on GitHub write tools (`add_issue_comment`,
     `gh pr comment`) that refuses unless a draft file was approved. That
     moves "never post without approval" from an instruction into a guard.
   - A `PostToolUse` hook that runs Prettier on edited files, so
     `format:check` never fails at review time.
3. **A reviewer sub-agent.** Run `/review-pr` as a sub-agent with read-only
   tools and a fresh context, so the reviewer doesn't inherit the writer's
   assumptions. It could also verify the red/green commits in parallel.
4. **`/review-pr` v3.** Add CI status to "Checks at head" once P3's pipeline
   exists, and make "Not checked" items like the red commit's typecheck
   actually run. Fresh exports need `npx next typegen` first, which is the
   same step P3 CI will need.
