Closes #

## Summary

<!-- What changed and why, in 2–4 sentences. -->

## Commits

<!-- One line per commit: `sha` type(scope): message. For TDD work, mark the red and green commits. -->

-

## Checks

- [ ] `npm run lint`
- [ ] `npx next typegen` + `npm run typecheck`
- [ ] `npm run test:coverage` — tests: \_\_\_ pass, coverage: \_\_\_%
- [ ] `npm run format:check`
- [ ] No secrets, `.env*` content, local paths or emails in the diff (Gitleaks pre-commit passed)
- [ ] Definition of Done (`docs/DEFINITION_OF_DONE.md`), including the security criteria, is met

## C.L.E.A.R. review (filled in by the reviewer)

Writer: <!-- partner + agent session that wrote the change -->
Reviewer: <!-- partner + agent session that reviewed it, e.g. `/review-pr` in a fresh session -->

| Check              | Finding | Evidence (`path:line` / commit) |
| ------------------ | ------- | ------------------------------- |
| **C** Context      |         |                                 |
| **L** Logic        |         |                                 |
| **E** Evidence     |         |                                 |
| **A** Architecture |         |                                 |
| **R** Risk         |         |                                 |

Human sign-off: <!-- name, approve / request changes -->

## AI Disclosure

<!-- Format from the course (W11, "PR Metadata for AI Code"). -->

- **% AI-generated:** ~\_\_%
- **AI tool:** <!-- e.g. Claude Code (+ skills / sub-agents / MCP used) -->
- **Human review:** <!-- e.g. Yes, C.L.E.A.R. applied by <partner>; what was read or changed -->
- **Security check:** <!-- e.g. input validated with zod, authorize() on every route, no secrets in diff -->
