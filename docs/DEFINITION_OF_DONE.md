# ClaudeX — Definition of Done

A change (one issue → one branch → one PR) is done only when every item
below holds. The reviewer checks them in the PR's C.L.E.A.R. review.

## 1. General

- [ ] The issue's acceptance criteria are all met and ticked.
- [ ] Domain features follow TDD: a red commit (tests only) before the green
      commit (implementation only); test names start with the AC id.
- [ ] `npm run lint`, `npx next typegen` + `npm run typecheck`,
      `npm run format:check` and `npm run test:coverage` pass; coverage stays
      at or above 70%.
- [ ] CI is green on the PR.
- [ ] PRD / ARCHITECTURE / TESTING / API docs and CLAUDE.md are updated when a
      decision changed.
- [ ] The PR description has the AI usage section (tools, rough AI share,
      human review) and the commits have no AI attribution trailers.
- [ ] The other partner reviewed the PR with C.L.E.A.R. and signed off.

## 2. Security acceptance criteria

- [ ] **No secrets in the repo.** The Gitleaks pre-commit check passed; no
      keys, tokens, connection strings, `.env*` content, local paths or
      emails in code, docs, evidence or screenshots.
- [ ] **Server-only secrets.** API keys, `AUTH_SECRET` and `DATABASE_URL` are
      read only on the server; no secret uses a `NEXT_PUBLIC_*` name, and no
      secret appears in a response, page, log line or client bundle.
- [ ] **Team API keys** (if the change stores them): encrypted at rest, never
      sent back to the client (show only "set" / last 4 characters), and
      readable only by the team's Admin.
- [ ] **Authorization on every route.** Every server route and server action
      resolves the actor from the session and calls `authorize(actor, action, target)`
      before reading or changing data; a task from another team is
      `FORBIDDEN`, never returned.
- [ ] **Input validation.** Every request body is parsed with its zod schema
      from `src/contracts/`; invalid input returns `VALIDATION_ERROR` and
      changes nothing.
- [ ] **Agents can't skip the rules.** Agent output only flows through the
      workflow state machine: no self-review, no skipping review, no going
      past the round limit, no approving on the Owner's behalf.
- [ ] **Agent output is data.** Task text and agent output are rendered as
      text (no `dangerouslySetInnerHTML`) and are never executed.
- [ ] **Dependencies.** `npm audit` in CI reports no high or critical
      vulnerabilities, or the PR explains why one is accepted.
- [ ] **OWASP Top 10.** The change was checked against the OWASP Top 10
      notes (`docs/OWASP.md`, imported in CLAUDE.md); the security-reviewer
      sub-agent output is linked when the change touches auth, data access or
      agent calls.
