# /tdd-ac — changelog

The v1 file is kept as [versions/SKILL.v1.md](versions/SKILL.v1.md). The
current skill is [SKILL.md](SKILL.md).

## v2 — after the first real run (AC-13, issue #18)

v1 was used on its first real task: `/tdd-ac AC-13` (record transition
history) on branch `feat/18-ac13-transition-history`. It produced a correct
red commit (`f887258`) and green commit (`32dc100`), and all 132 tests pass.
The run also showed what v1 left to chance. Each v2 change comes from one of
those observations.

| What happened in the AC-13 run                                                                                                                                                                                                               | What v2 changes                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1 only said "run `npm test`". The session ran lint and coverage on its own, but nothing in the skill required it.                                                                                                                           | New §3 Checks: a fixed table of every check (`test:coverage`, `lint`, `typecheck`, format, domain imports) that must run each time.                                                |
| `npm run typecheck` was reported as failing on `src/app/layout.tsx`, because the Next.js route types (`LayoutProps`) did not exist yet. Running `npx next typegen` first makes it pass.                                                      | §3 runs `npx next typegen` before `typecheck` and explains why.                                                                                                                    |
| `npm run format:check` failed on 16 files the change never touched: Git on Windows (`core.autocrlf=true`) checks files out with CRLF line endings.                                                                                           | §3 checks formatting only on the files the run changed, and tells Claude to report the pre-existing CRLF issue instead of fixing it.                                               |
| Adding `history` broke 10 existing tests that compare whole workflows with `toEqual`. v1 said nothing about this; the session decided on its own to update them in the red commit and asked for review afterwards.                           | §1 step 3 makes that the rule: find existing whole-object assertions, update them in the red commit so green has no test changes, and list them in the report.                     |
| v1 said "run it and see it fail", but not _why_ it should fail.                                                                                                                                                                              | §1 steps 4–5 require reading the failure messages: new tests must fail because the behaviour is missing, not because of a typo or import; a test that already passes is not "red". |
| The API changed (`TransitionRecord`, `Workflow.history`) but the plan was not updated. It took a follow-up prompt, and that session then also found `docs/TESTING.md` out of date (AC range, test-file list) — committed later as `1f8ae22`. | New §4 Docs: which sections of the plan and TESTING.md to update when the API, a test file or the AC list changes, in one `docs(plan)` commit.                                     |
| v1 did not check the branch before committing.                                                                                                                                                                                               | New §0 Preflight: stop on `main` or on a dirty working tree; read the plan's API section before designing.                                                                         |
| v1's report was "two commit hashes and the test result".                                                                                                                                                                                     | §5 Report lists commits, updated existing tests, every check result (including pre-existing failures) and design choices to review; it says not to push or open a PR.              |

## v1 — first version

Nine steps taken from `CLAUDE.md` and `docs/TESTING.md`: find the AC, write
the test, see it fail, commit red, implement, run `npm test`, commit green,
report. Rules: no implementation in red, pure domain code, no AI attribution,
no history rewrites.
