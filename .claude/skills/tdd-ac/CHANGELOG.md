# /tdd-ac — changelog

The v1 file is kept as [versions/SKILL.v1.md](versions/SKILL.v1.md). The
current skill is [SKILL.md](SKILL.md).

## v2 — after the first real run (AC-13, issue #24)

v1 was used on its first real task: `/tdd-ac AC-13` (record transition
history) on branch `feat/24-ac13-transition-history`. It produced a correct
red commit (`60bc1ea`: 11 new tests in `transition-history.test.ts`, 20
failing tests in total, all because `history` did not exist yet) and green
commit (`9bdb4d7`). All 135 tests pass and domain coverage is 100%. The run
also showed what v1 left to chance. Each v2 change comes from one of those
observations.

| What happened in the AC-13 run                                                                                                                                                                                                          | What v2 changes                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1 only said "run `npm test`". The session ran typecheck, lint, coverage and an import check on its own, but nothing in the skill required it.                                                                                          | New §3 Checks: a fixed table of every check (`test:coverage`, `lint`, `typecheck`, format, domain imports) that must run each time.                                                |
| `typecheck` passed only because `.next/types` already existed on this machine from earlier dev runs. `LayoutProps` in `src/app/layout.tsx` is a Next.js-generated type, so on a clone without `.next` the same check fails.             | §3 runs `npx next typegen` before `typecheck` and explains why, so the result does not depend on leftover build output.                                                            |
| `npm run format:check` failed on 17 files the change never touched: Git on Windows (`core.autocrlf=true`) checks files out with CRLF line endings.                                                                                      | §3 checks formatting only on the files the run changed, and tells Claude to report the pre-existing CRLF issue instead of fixing it.                                               |
| Adding `history` broke 9 existing "every other field unchanged" tests (AC-03 to AC-10) that compare whole workflows with `toEqual`. v1 said nothing about this; the session decided on its own to update them in the red commit.        | §1 step 3 makes that the rule: find existing whole-object assertions, update them in the red commit so green has no test changes, and list them in the report.                     |
| v1 said "run it and see it fail", but not _why_ it should fail. This time the session checked the reason on its own (all 20 failures were the missing `history`).                                                                       | §1 steps 4–5 require reading the failure messages: new tests must fail because the behaviour is missing, not because of a typo or import; a test that already passes is not "red". |
| The API changed (`TransitionRecord`, `Workflow.history`) but the plan and `docs/TESTING.md` were not updated. The session only mentioned it as "a separate docs change"; it took a follow-up prompt to get the docs commit (`c14b641`). | New §4 Docs: which sections of the plan and TESTING.md to update when the API, a test file or the AC list changes, in one `docs(plan)` commit.                                     |
| v1 never checks the branch or working tree before committing. Nothing went wrong this time, but a run started on `main` would have committed straight to it.                                                                            | New §0 Preflight: stop on `main` or on a dirty working tree; read the plan's API section before designing.                                                                         |
| v1's report was "two commit hashes and the test result". The session wrote a fuller report anyway, but its shape depended on the run.                                                                                                   | §5 Report lists commits, updated existing tests, every check result (including pre-existing failures) and design choices to review; it says not to push or open a PR.              |

## v1 — first version

Nine steps taken from `CLAUDE.md` and `docs/TESTING.md`: find the AC, write
the test, see it fail, commit red, implement, run `npm test`, commit green,
report. Rules: no implementation in red, pure domain code, no AI attribution,
no history rewrites.
