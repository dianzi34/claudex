# HW5 submission — Bo Pang

Custom Skill + MCP Integration (individual). Repository:
<https://github.com/dianzi34/claudex> (shared with Xinyu Li for the team
project; this submission covers only Bo's skill and MCP work). Tracking:
issue #29, PR #30.

My skill is `/review-pr`, a C.L.E.A.R. pull-request reviewer. Xinyu's
`/tdd-ac` writes one acceptance criterion per PR, `/review-pr` reviews it, and
a human approves the review before it is posted. That is the writer/reviewer
pattern P3 needs.

## Deliverables

### 1. `.claude/skills/` with the custom skill, v1 and v2

| What                          | Where                                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Skill (current, v2)           | [.claude/skills/review-pr/SKILL.md](../../.claude/skills/review-pr/SKILL.md): `name`, `description`, `argument-hint` metadata; rules, steps 1–6 |
| Skill v1                      | [.claude/skills/review-pr/versions/SKILL.v1.md](../../.claude/skills/review-pr/versions/SKILL.v1.md) (commit `4d76bbd`)                         |
| What changed v1 → v2, and why | [.claude/skills/review-pr/CHANGELOG.md](../../.claude/skills/review-pr/CHANGELOG.md) (commit `588d5c8`)                                         |

Tested on two real tasks:

| Version | Task                            | Result                                                                                                                                                                                  |
| ------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1      | Review PR #27 (AC-13, by Xinyu) | [Posted comment](https://github.com/dianzi34/claudex/pull/27#issuecomment-7467849164). Found real nits, but the red/green re-run was denied and left under "Not checked"                |
| v2      | Review PR #28 (AC-14, by Xinyu) | [Posted comment](https://github.com/dianzi34/claudex/pull/28#issuecomment-7475410964). Every red/green commit re-run on its own, all checks at head, read and posted through GitHub MCP |

### 2. MCP server configuration and usage demonstration

| What                         | Where                                                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Server                       | GitHub remote MCP, `https://api.githubcopilot.com/mcp/`, added with `claude mcp add --transport http --scope user github …`                                                          |
| Setup doc (how to reproduce) | [docs/hw5/MCP_SETUP_MACOS.md](MCP_SETUP_MACOS.md): token, `claude mcp add`, verify, troubleshooting                                                                                  |
| Config                       | User scope (`~/.claude.json`) stores only `Bearer ${GITHUB_PAT}`, not the token. The same server is in the project's [.mcp.json](../../.mcp.json)                                    |
| Demonstrated task            | `/review-pr 28`: `pull_request_read` + `issue_read` to read the PR, local TDD verification, human approval, `add_issue_comment` to post. See the setup doc's "Demonstration" section |

### 3. Screenshots and session logs

[docs/hw5/evidence/bo/](evidence/bo/README.md) has an index of every file:

- v1 run on #27: 5 screenshots + full session export
- v2 run on #28: draft screenshot, 2 screenshots of the posted comment, full
  session export
- MCP: `claude mcp list` Connected, `/mcp` failing before the restart, and
  `/mcp` with 47 tools after it

### 4. Retrospective

[docs/hw5/RETROSPECTIVE_BO.md](RETROSPECTIVE_BO.md) covers how the skill
changed my workflow, what MCP enabled, and what I'd build next (hooks,
sub-agent, branch protection).

## AI usage

Claude Code (Opus) drafted most of the skill text, the CHANGELOG and these
docs (about 80%). I ran both skill versions on real PRs, compared the v2
numbers with a separate run of the same commits, approved each review before
it was posted, and reviewed every document.
