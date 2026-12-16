# ClaudeX — OWASP Top 10 notes

Status: P3 (#49). Owner: Bo Pang. Reviewer: Xinyu Li.

How each OWASP Top 10:2025 category applies to ClaudeX and the control we
use. The "Where" column says where the control lives. Some controls are
still in open PRs (marked "PR #n"), and gaps are named as gaps, not as
controls. The security Definition of Done (`docs/DEFINITION_OF_DONE.md` §2)
is the per-PR checklist. The `security-reviewer` sub-agent
(`.claude/agents/security-reviewer.md`) checks changes against this file.

## 1. The four risks that matter most here

1. **Secrets.** These are server-only:
   - Auth.js (`AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`)
   - `DATABASE_URL`
   - `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`

   Rules for them:
   - Read them only in server modules.
   - Never use a `NEXT_PUBLIC_*` name.
   - Never put one in a response, page, log line or error message.
   - Never commit them: `.env.local` only, and the Gitleaks pre-commit hook blocks them.
   - Neon connection strings are shared privately and never go in the repo or a PR.

2. **Role checks on every route.** Every route handler and server action:
   - resolves the `Actor` from the session (never from the body)
   - calls `authorize(actor, action, target)` before reading or changing data
   - checks that the task's `teamId` is the actor's team

   A task from another team is `403 FORBIDDEN`, never returned. The proxy's
   `401` for signed-out requests is only the first layer.

3. **Input validation.** Every request body is parsed with its zod schema
   from `src/contracts/`. Invalid input returns `400 VALIDATION_ERROR` and
   changes nothing. The domain validates again (typed `ValidationError`).
4. **Prompt injection through task content.** Task descriptions, checklist
   items, comments and agent output are untrusted text. Descriptions, checklist
   items and agent output reach the other agent's prompt; all of them reach the UI
   (comments reach only the UI). Controls:
   - **In prompts:** they sit inside named tags with `< > &` escaped, and the
     system prompt says tagged text is data.
   - **In the UI:** they are rendered as React text, never with
     `dangerouslySetInnerHTML`, and are never executed.
   - **Enforced in code, not in prompts:** an agent can't approve for the
     Owner, review its own version or pass the round cap. A successful
     injection can at most get a wrong verdict, and the Owner still decides.

## 2. OWASP Top 10:2025 → ClaudeX

| ID  | Category                               | How it applies to ClaudeX                                                                                            | Control                                                                                                                                                                                                                                                                                                                                            | Where                                                                                                                                                                       |
| --- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01 | Broken Access Control                  | A collaborator runs a round or decides; a user reads another team's task by id (IDOR); an admin acts as a task owner | Pure, default-deny `authorize()`. Cross-team actors are refused first, and run-round / decide need `userId === ownerId`. Routes take team and role from the session and compare `task.teamId` before returning anything.                                                                                                                           | `src/domain/auth/` (AC-15 … AC-19); server actions in `src/app/tasks/actions.ts`, `src/app/tasks/[id]/actions.ts`, `src/app/admin/actions.ts`; API route handlers in PR #68 |
| A02 | Security Misconfiguration              | Live API keys used by accident; a proxy matcher that skips a protected path; verbose errors in production            | `APP_MODE=demo` by default; live providers need both `APP_MODE=live` and the agent's key. The proxy covers every path except static assets. Error responses use the fixed `{ error: { code, message } }` shape with no stack. The CI workflow default is `contents: read`; only the AI-review job gets PR and issue write.                         | `src/infra/agents/select-agents.ts`, `src/proxy.ts`, `docs/API.md`, `.github/workflows/ci.yml`                                                                              |
| A03 | Software Supply Chain Failures         | A vulnerable or hijacked npm package; an unpinned beta; a compromised GitHub Action                                  | `npm audit --audit-level=high` fails CI. New runtime packages need both partners' agreement. Betas and Prisma are pinned exactly. The `effect` override patches a high ReDoS advisory. Gitleaks runs pre-commit. **Gap:** Actions are pinned to major tags, not commit SHAs.                                                                       | `ci.yml`, `package.json`, PR #58, `.githooks/pre-commit`                                                                                                                    |
| A04 | Cryptographic Failures                 | A forged session; secrets or keys at rest in plain text                                                              | Auth.js JWT session encrypted (JWE) with a key derived from `AUTH_SECRET` (server env), over HTTPS on Vercel. No passwords are stored (GitHub OAuth). **If** team API keys are ever stored, they are encrypted at rest and shown only as "set" / last 4 (DoD). Not implemented yet.                                                                | `src/auth.ts`, `docs/DEFINITION_OF_DONE.md` §2                                                                                                                              |
| A05 | Injection                              | SQL through Prisma raw queries; HTML in task text; prompt injection between agents                                   | Prisma's parameterised API. The only raw SQL is a constant `TRUNCATE` in a test. React escapes text, and `dangerouslySetInnerHTML` is banned. Untrusted prompt text is tagged and escaped (§1.4). zod parses every body.                                                                                                                           | `src/infra/prisma/` (PR #58), `src/infra/agents/prompts.ts`, `src/contracts/`                                                                                               |
| A06 | Insecure Design                        | Agents loop forever, review their own work, or approve for the human                                                 | The workflow state machine is the only way state changes. `assignRoles` + `assertNotSelfReview`, the `maxRevisions` cap (`reachedCap`), and `OWNER_*` events only from the owner's decision route. One agent step per request.                                                                                                                     | `src/domain/workflow/`, `src/domain/roles/`, `src/domain/rounds/`                                                                                                           |
| A07 | Authentication Failures                | Data routes reachable without a session; an open redirect after sign-in                                              | GitHub OAuth through Auth.js. The proxy returns `401 UNAUTHENTICATED` for signed-out `/api/*` and redirects pages to sign-in. `callbackUrl` is a same-origin path, and the Auth.js default redirect check refuses other origins.                                                                                                                   | `src/proxy.ts`, `src/infra/auth/route-access.ts` (AC-20)                                                                                                                    |
| A08 | Software or Data Integrity Failures    | Malformed agent replies or stored JSON trusted as-is; CI running untrusted PR code with secrets                      | Provider replies are shape-checked, and verdicts must match the checklist, or the result is an `AgentError` with the task unchanged. Request bodies go through zod. The CI AI-review job reads secrets only through `env`, runs only on PRs, and limits its tools.                                                                                 | `src/infra/agents/` + `src/domain/rounds/`, `ci.yml`                                                                                                                        |
| A09 | Security Logging and Alerting Failures | Secrets leaking into logs; failures disappearing silently                                                            | No `console.*` of secrets. `AgentError` messages are fixed strings (agent + HTTP status, never the key or body). Worker failures are recorded in the workflow (`workerFailures`, `lastWorkerError`, `history`). **Gap:** no central logging or alerting for refused access; Vercel's request logs are all we have.                                 | `src/infra/agents/prompts.ts`, `src/domain/workflow/` (AC-13, AC-14)                                                                                                        |
| A10 | Mishandling of Exceptional Conditions  | An error that fails open; a half-saved task; provider errors leaking details                                         | `authorize()` is default-deny. Typed errors map to fixed codes (`VALIDATION_ERROR`, `INVALID_TRANSITION`, `AGENT_FAILED`, …). Failed transitions leave the workflow unchanged (D2). A reviewer failure leaves the task unchanged. **Gap:** two concurrent `runRound` calls on one task could both write; repositories have no optimistic lock yet. | `docs/API.md`, `src/domain/workflow/errors.ts`, `src/domain/rounds/`                                                                                                        |

## 3. Known gaps (tracked, not hidden)

- **GitHub Actions:** pinned to major tags (`@v4`, `@v1`), not commit SHAs (A03).
- **Server-only imports:** no `import "server-only"` guard on the modules that read keys yet. That needs the `server-only` package and both partners' agreement (security-reviewer finding 3 on PR #59).
- **Agent output:** no length cap (security-reviewer finding 4 on PR #59).
- **Concurrent `runRound`** on the same task is not serialised (A10).
- **Logging:** no security event logging or alerting beyond the platform's request logs (A09).
