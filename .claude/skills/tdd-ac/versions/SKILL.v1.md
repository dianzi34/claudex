---
name: tdd-ac
description: Implement one ClaudeX acceptance criterion (AC-xx from docs/PRD.md) with strict TDD — write the failing test, commit it alone as "red", then write the smallest implementation and commit it as "green". Use when the user asks to implement, build or TDD a specific AC.
argument-hint: AC-xx
---

# /tdd-ac — one acceptance criterion, red → green

Implement the acceptance criterion given in `$ARGUMENTS` (for example `AC-13`)
using the project's strict TDD cycle. One invocation = one AC = one red commit
plus one green commit.

## Steps

1. **Find the AC.** Read `docs/PRD.md` and locate the AC with this id. Restate
   it to the user in one or two sentences. If the id does not exist, stop and
   say so.
2. **Pick the test file.** Tests live in `tests/unit/` mirroring
   `src/domain/` (for the workflow: `tests/unit/workflow/`). Use an existing
   behaviour file if the AC belongs to its group, or create a new
   `<behaviour>.test.ts`. Reuse helpers from `fixtures.ts`.
3. **Write the test (red).**
   - Group in `describe("AC-xx …")`; every `it(...)` name starts with `AC-xx`.
   - Import source only through `@/domain/workflow`.
   - Assert behaviour on the returned value or the thrown typed error.
4. **Run it and see it fail:** `npx vitest run -t "AC-xx"`.
5. **Commit the test on its own:**
   `test(workflow): AC-xx red — <behaviour under test>`
6. **Implement (green).** Write the smallest change in `src/domain/` that
   makes the test pass.
7. **Run the full suite:** `npm test`. All tests must pass.
8. **Commit the implementation:**
   `feat(workflow): AC-xx green — <what was implemented>`
9. **Report** the two commit hashes and the test result to the user.

## Rules

- No implementation code in the red commit; no test changes in the green commit.
- Domain code stays pure: no I/O, timers, randomness or `Date.now()`, no new
  runtime dependencies.
- No AI attribution trailers (`Co-Authored-By`) in commits.
- Never rewrite history to fake a red → green sequence.
