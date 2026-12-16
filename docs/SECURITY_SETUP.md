# Security setup (each teammate, once per clone)

## Gitleaks pre-commit check

Every commit is scanned for secrets by `.githooks/pre-commit`. A commit with
a secret is refused.

1. Install Gitleaks:
   - macOS: `brew install gitleaks`
   - Windows: `winget install gitleaks` (or `scoop install gitleaks`)
2. Run `npm install` (or `npm ci`) in the repo. Its `prepare` script runs
   `git config core.hooksPath .githooks`, which turns the hook on.
3. Check it: `git config core.hooksPath` prints `.githooks`.

If Gitleaks is missing, the hook refuses the commit and says how to install
it. To check the whole history by hand: `gitleaks git --redact`.

Never bypass the hook with `--no-verify`. If Gitleaks flags a false
positive, fix it with a `.gitleaksignore` entry in a reviewed PR.

## Claude Code hooks

`.claude/settings.json` runs two Node scripts from `.claude/hooks/`
(no extra tools needed beyond Node and `npm install`):

- `block-co-authored-by.mjs` (PreToolUse, Bash) refuses a `git commit` that
  carries a `Co-Authored-By` trailer.
- `prettier-on-edit.mjs` (PostToolUse, Edit / MultiEdit / Write) formats the
  edited file with the project's Prettier.

Claude Code loads them when a session starts in the repo folder.
