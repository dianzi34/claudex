# ClaudeX

**Two AIs check each other's work, and a human has the last word.**

You describe a task and a checklist. One agent (Claude or Codex) writes a
result, and the other reviews it item by item against your checklist. If any
item fails, the result goes back for a revision. Revisions are capped, so the
loop always ends, and the task owner gives the final approval or rejection.

- **Production:** TBD (Vercel, #40)
- **Blog post:** TBD (#50)
- **Video:** TBD

Built by Xinyu Li and Bo Pang for CS6983 AI Coding (Project 3), with Claude
Code. The process evidence is in [`docs/p3/SUBMISSION.md`](docs/p3/SUBMISSION.md).

## The problem

When an AI writes code or text, someone still has to check it. A second
model can do the first pass, but two agents can also argue forever, or one
can quietly approve its own work. ClaudeX makes that loop predictable:

- **The writer never reviews its own work.** Roles are fixed or alternate
  each round, and a self-review is refused.
- **Review follows your checklist**, with a pass or fail and a reason for
  every item, not a vague "looks good".
- **The loop always ends.** After the revision cap, the task goes to a human.
- **Every step is recorded:** each version, each verdict and each state change.

## Roles

| Role         | Can do                                                                        |
| ------------ | ----------------------------------------------------------------------------- |
| Owner        | Create tasks with a checklist and revision cap, run rounds, approve or reject |
| Collaborator | View tasks, versions and feedback, and comment (for example, suggest an item) |
| Admin        | Manage team members, their roles and shared checklist templates               |
| Writer agent | Produce a result, or a revised result from the review feedback                |
| Reviewer     | Pass or fail each checklist item with a reason; never reviews its own version |

Users sign in with GitHub. Every route checks the role with `authorize()`
before it reads or changes data, and a task from another team is refused.

## Demo mode

ClaudeX runs in **demo mode** by default (`APP_MODE=demo`). Both agents
return prepared, deterministic responses, so you can try the whole loop with
no API keys and no cost. With `APP_MODE=live`, an agent whose key is set
(`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`) calls the real provider. Keys are
read only on the server.

## Architecture

```mermaid
flowchart LR
  browser["Browser"] --> proxy["Next.js proxy<br/>(sign-in check)"]
  proxy --> app["Next.js app<br/>pages + API routes"]
  app --> contracts["contracts<br/>zod request schemas"]
  app --> domain["domain<br/>workflow state machine,<br/>authorize, assignRoles, runRound"]
  domain --> ports["ports<br/>TaskRepository, TeamRepository,<br/>AgentProvider"]
  container["infra/container.ts<br/>picks the implementations"] -.-> ports
  ports --> memory["In-memory repositories<br/>(tests, demo)"]
  ports --> prisma["Prisma repositories"]
  prisma --> pg[("PostgreSQL<br/>Neon in production")]
  ports --> demo["Demo agents"]
  ports --> anthropic["Anthropic API<br/>(Claude)"]
  ports --> openai["OpenAI API<br/>(Codex)"]
```

- **`src/domain/`** holds the pure business rules: the workflow state machine
  (`pending`, `generating`, `in_review`, `revising`, `awaiting_human`,
  `completed`, `rejected`), permissions, role rotation and one agent round.
  It imports nothing from Next.js, React, Node I/O or any SDK.
- **`src/infra/`** implements the ports: in-memory fakes, Prisma repositories
  and the agent providers. `container.ts` is the only place that chooses
  between them.
- **`src/app/`** is the Next.js App Router: pages and the API in
  [`docs/API.md`](docs/API.md).

Decisions and layer rules: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Requirements and acceptance criteria: [`docs/PRD.md`](docs/PRD.md).

## Run it locally

Requirements: Node 24, npm, and [Gitleaks](docs/SECURITY_SETUP.md) for the
pre-commit secret scan.

```bash
npm install                  # also turns on the Gitleaks pre-commit hook
cp .env.example .env.local   # never commit .env.local
npm run dev                  # http://localhost:3000
```

To sign in locally, create a GitHub OAuth App with the callback URL
`http://localhost:3000/api/auth/callback/github`. Then fill in
`AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` and `AUTH_SECRET` (`npx auth secret`)
in `.env.local`. Without them, only the signed-out home page works.

## Tests

```bash
npm test                     # all unit tests once
npm run test:coverage        # with V8 coverage (CI requires ≥ 70%)
npx vitest run -t "AC-06"    # one acceptance criterion by name
npm run lint && npm run typecheck && npm run format:check
```

The domain is built with strict TDD: each acceptance criterion has a
failing-test commit before its implementation commit, and every test name
starts with its AC id. See [`docs/TESTING.md`](docs/TESTING.md).

The Prisma integration tests (#58) run only when `TEST_DATABASE_URL` points
to a **throwaway** PostgreSQL database, because they empty every table
first. The steps are in `docs/TESTING.md` §5.

CI (`.github/workflows/ci.yml`) runs lint, typecheck, the tests with the
coverage gate (against a Postgres service), build, Playwright E2E,
`npm audit` and an AI review of each pull request.

## Status

This README describes the app as planned for submission. Some parts are
still in open pull requests:

| Part                                         | Where     |
| -------------------------------------------- | --------- |
| Workflow state machine, permissions, sign-in | merged    |
| CI pipeline                                  | merged    |
| Role rotation (`assignRoles`)                | #54       |
| `runRound` and the demo / live agents        | #59       |
| Prisma repositories                          | #58       |
| Task API routes                              | #65       |
| Task pages, Admin page                       | #35 – #37 |
| Playwright E2E                               | #38       |
| Vercel deploy                                | #40       |

## Security

No secrets in the repo (Gitleaks on every commit), server-only keys,
authorization on every route, zod validation on every request body, and agent
output treated as data. The checklist is in
[`docs/DEFINITION_OF_DONE.md`](docs/DEFINITION_OF_DONE.md).
