# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

ClaudeX — Claude (Anthropic API) and Codex (OpenAI API) check each other's work: one agent writes a result, the other reviews it against the owner's checklist, revisions are capped, and a human gives final approval. Roles: Owner, Collaborator, Admin. The app runs in demo mode (prepared agent responses) by default; teams can bring their own API keys. Project 3 builds the full-stack app on top of the HW4/HW5 workflow state machine (`src/domain/workflow/`); the P3 plan and work split are in `docs/p3/PLAN.md`. Product requirements and acceptance criteria (workflow AC-01 … AC-14, permissions AC-15 … AC-19 via `authorize()` in `src/domain/auth/`, role rotation AC-21 … AC-26 via `assignRoles()` in `src/domain/roles/`, agent rounds AC-27 … AC-32 via `runRound()` in `src/domain/rounds/` and the providers in `src/infra/agents/`, task creation and membership AC-33 … AC-35, owner decision and comments AC-36 … AC-37, admin AC-38 … AC-40, task API routes AC-41 … AC-46 via the handlers in `src/app/api/_lib/`, the E2E sign-in gate AC-47 in `src/infra/auth/e2e-login.ts`):

@docs/PRD.md

`README.md` is the public overview: problem, roles, demo mode, the Mermaid architecture diagram, and how to run and test the app. Keep its diagram in sync with the one in `docs/p3/SUBMISSION.md`.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript strict, zod 4 (request schemas), Tailwind v4, Vitest 5 + V8 coverage, ESLint 9, Prettier 3, npm, Node 24.

```bash
npm run dev            # Next dev server on http://localhost:3000
npm run build          # production build
npm run lint           # ESLint (next core-web-vitals + typescript + prettier)
npm run typecheck      # tsc --noEmit
npm run format:check   # Prettier check (npm run format to write)
npm test               # vitest run (all tests once)
npm run test:watch
npm run test:coverage  # v8 coverage, text + html in coverage/

npx vitest run tests/unit/workflow/create-workflow.test.ts   # single file
npx vitest run -t "AC-06"                                    # single test / AC by name
npx playwright test    # E2E (tests/e2e/*.spec.ts): builds + starts the app in demo mode with the test-only sign-in
```

## Architecture decisions

- Layers: `src/domain/` (pure business rules and the ports in `ports.ts`), `src/contracts/` (zod request schemas and error codes, see `docs/API.md`), `src/app/` (Next.js), `src/infra/` (adapters and in-memory fakes; `container.ts` is the only place that picks implementations). Dependencies point inward — `domain` imports nothing from `app`, `infra`, `next`, `react`, Node I/O or any SDK.
- D1: the workflow state machine is pure domain code (workflow + event → next workflow).
- D2: workflow values are immutable; a failed transition leaves the input unchanged.
- D3: plain-TypeScript transition table, no XState or similar.
- D4: tests live in `tests/unit/`, not next to source.
- State machine API, error semantics (thrown typed errors) and test file layout are decided in the merged stage ② plan:

@docs/plans/workflow-state-machine.md

@docs/ARCHITECTURE.md

Config notes not covered there:

- **Next.js 16** with `cacheComponents` and `partialPrefetching` in `next.config.ts` — use the Cache Components model (`"use cache"`, Suspense for dynamic data), not the old `fetch`-cache/route-segment-config model. Typed route helpers like `LayoutProps<"/">` are Next-generated globals.
- **Tailwind v4** runs through Turbopack: `*.css` uses the `@tailwindcss/turbopack` loader (no PostCSS config, no `tailwind.config`). `globals.css` is imported in `src/app/layout.tsx`.
- **Path alias** `@/*` → `src/*` is defined in both `tsconfig.json` and `vitest.config.mts` — keep them in sync.

## Coding conventions

- TypeScript `strict`; no `any` (`@typescript-eslint/no-explicit-any` via `eslint-config-next/typescript`). `isolatedModules` is on — use `import type` for type-only imports.
- Import from `src/` via `@/…`, not long relative paths.
- Formatting is Prettier defaults (`.prettierrc` is `{}`): double quotes, semicolons, 2-space indent, trailing commas, 80-column width. ESLint defers formatting to Prettier — don't hand-format against it.
- Domain code (`src/domain/`) is pure and immutable: no mutation of inputs, no I/O, timers, randomness or `Date.now()` (pass time in); return new values with `readonly` types.

## Testing strategy

Strict TDD, one acceptance criterion per red → green → refactor cycle; the failing test is committed on its own first. Tests live in `tests/unit/` mirroring `src/domain/`, use `.test.ts` (`.test.tsx` is not collected; no jsdom/RTL yet), and every test name starts with its AC id. Assert behaviour, edge cases and immutability. Coverage counts only `src/**/*.ts`. Commit format and details:

@docs/TESTING.md

A change is done only when it meets the Definition of Done, including its security acceptance criteria (Gitleaks pre-commit check; setup in `docs/SECURITY_SETUP.md`):

@docs/DEFINITION_OF_DONE.md

OWASP Top 10:2025 notes for ClaudeX: the four main risks (secrets, role checks on every route, input validation, prompt injection through task content), each category's control, and the known gaps. The `security-reviewer` sub-agent checks changes against it:

@docs/OWASP.md

## Do's and don'ts

- Do keep each change scoped to one issue/AC; update the PRD/ARCHITECTURE/TESTING docs when a decision changes, rather than restating it here.
- Do run `lint`, `typecheck`, `format:check` and `test` before opening a PR.
- Don't add runtime dependencies to domain code (`src/domain/`) — no state-machine library or anything else. Other layers may add one only after both teammates agree in the PR.
- Do talk to storage and AI agents only through the ports in `src/domain/ports.ts`, obtained from `getContainer()`; every new repository implementation must pass the shared contract suites in `tests/contract/`.
- Don't write implementation in a red commit, or tests in a green commit.
- Don't put secrets in code or `NEXT_PUBLIC_` vars; copy `.env.example` to `.env.local` (never committed).

## Team workflow rules

This is a two-person course project (graded on authentic Claude Code workflow and TDD history):

- One issue → one branch → one PR. Never push directly to `main`.
- TDD: commit the failing test on its own first, then the implementation. Never rewrite history to manufacture RED→GREEN evidence.
- Commits must **not** carry AI attribution (no `Co-Authored-By: Claude` trailers). Record AI usage in the PR description instead (tools used, rough AI %, human review done).
- Evidence (logs, test output, standups) must be real; mark gaps as "TBD" rather than filling them in. Redact keys and local paths.
- Force-push, history rewrites and deploys need both teammates' confirmation.
