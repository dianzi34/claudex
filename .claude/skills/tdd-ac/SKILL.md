---
name: tdd-ac
description: Implement one ClaudeX acceptance criterion (AC-xx from docs/PRD.md) with strict TDD — commit the failing test alone as "red", the smallest implementation as "green", then run every project check and sync the docs. Use when the user asks to implement, build or TDD a specific AC.
argument-hint: AC-xx
---

# /tdd-ac — one acceptance criterion, red → green → checks → docs

Implement the acceptance criterion given in `$ARGUMENTS` (for example `AC-14`)
using the project's strict TDD cycle (`docs/TESTING.md`). One invocation = one
AC = one red commit, one green commit and, if needed, one docs commit.

## 0. Preflight

- Run `git branch --show-current` and `git status --short`. Stop if the branch
  is `main` (the project never commits to `main`) or the working tree has
  changes you did not make — ask the user what to do.
- Find the AC in `docs/PRD.md` and restate it in one or two sentences. If the
  id does not exist, stop and say so; do not invent the criterion.
- Read `docs/plans/workflow-state-machine.md` §4 (public API) so new fields
  and events fit the existing design.

## 1. Red — failing test, committed alone

1. Put the tests in `tests/unit/` mirroring `src/domain/` (workflow:
   `tests/unit/workflow/`). A new AC that is its own behaviour gets its own
   `<behaviour>.test.ts`; reuse helpers from `fixtures.ts`.
2. `describe("AC-xx …")`; every `it(...)` name starts with `AC-xx`. Import
   only through `@/domain/workflow`. Assert behaviour on the returned value or
   the typed error class, plus edge cases and immutability (`structuredClone`
   snapshot before, deep-equal after).
3. **Existing tests that the change will break.** If the AC adds a field or
   changes a shape, find existing assertions that compare whole objects
   (`toEqual({ ...workflow, … })`) and would fail once the feature exists.
   Update them **in the red commit**, so the green commit contains no test
   changes. List every touched existing test in the final report.
4. Run `npx vitest run -t "AC-xx"` and **read the failure messages**. Each new
   test must fail because the behaviour is missing (for example `history` is
   `undefined`), not because of a typo, a bad import or a syntax error. If a
   new test passes already, say so — it is not a red test.
5. Run `npm test` and note which tests fail: only the new AC tests and the
   updated existing ones should fail.
6. Commit only test files:
   `test(workflow): AC-xx red — <behaviour under test>`

## 2. Green — smallest implementation, committed alone

1. Write the smallest change in `src/domain/` that makes the tests pass. Keep
   one place of truth (for example record something once in `transition()`,
   not in every handler). Domain stays pure: no I/O, timers, randomness,
   `Date.now()`, mutation or new runtime dependencies; freeze returned values.
2. Run `npm test` — **all** tests must pass.
3. Commit only `src/` files:
   `feat(workflow): AC-xx green — <what was implemented>`

## 3. Checks — run all of them

| Check            | Command                                                           | Note                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Tests + coverage | `npm run test:coverage`                                           | `src/domain/workflow/` must stay at 100%                                                                                                        |
| Lint             | `npm run lint`                                                    | must be clean                                                                                                                                   |
| Types            | `npx next typegen` then `npm run typecheck`                       | `typegen` creates the Next.js route types (`LayoutProps`) that `src/app/` needs; without it typecheck fails on `layout.tsx` for a fresh clone   |
| Format           | `npx prettier --check <files you changed>`                        | only your files: on Windows with `core.autocrlf=true` the whole-repo `format:check` reports CRLF on untouched files; mention that, don't fix it |
| Domain imports   | grep `src/domain/` for `from "next`, `from "react`, `from "node:` | must find nothing                                                                                                                               |

If a check fails because of your change, fix it with a new commit
(`fix(workflow): …` or `style(workflow): …`); never amend or rewrite the red or
green commit.

## 4. Docs — keep them in sync

If the public API, a test file or the AC list changed, update in one commit:

- `docs/plans/workflow-state-machine.md`: §4 API (new types and fields), §5
  (add the AC to a round), §6 (new test file), §7 (a decision row if a design
  choice was made).
- `docs/TESTING.md`: the AC range and the test-file list.

Commit: `docs(plan): <what changed> for AC-xx`. Skip this step only if nothing
in those docs is out of date, and say so.

## 5. Report

Tell the user:

- the AC in one sentence;
- the commit hashes and subjects (red, green, docs, any fix);
- which existing tests were updated in the red commit, and why;
- the result of every check in §3, including pre-existing failures you did not
  cause;
- any design choice the user should review.

Do **not** push, and do not open a PR — leave that to the user.

## Rules

- No implementation code in the red commit; no test changes in the green commit.
- No AI attribution trailers (`Co-Authored-By`) in commits.
- Never squash, amend, reorder or rewrite commits to fake a red → green history.
- Stay inside this one AC; note anything else you notice instead of fixing it.
