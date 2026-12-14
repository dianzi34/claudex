#!/usr/bin/env node
// PreToolUse hook (Bash): refuse a `git commit` whose command carries a
// Co-Authored-By trailer. Team rule (CLAUDE.md): commits have no AI
// attribution; AI usage goes in the PR description instead.
// Exit 2 blocks the tool call and shows stderr to Claude.
import { readFileSync } from "node:fs";

function isBlocked(command) {
  if (typeof command !== "string") return false;
  const isCommit = /\bgit\b(?:\s+-\S+(?:\s+\S+)?)*\s+commit\b/.test(command);
  return isCommit && /co-authored-by\s*:/i.test(command);
}

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8") || "{}");
} catch {
  process.exit(0); // not our input; never block on a parse error
}
if (isBlocked(input?.tool_input?.command)) {
  process.stderr.write(
    "Blocked: this git commit contains a Co-Authored-By trailer. " +
      "Team rule (CLAUDE.md): commits carry no AI attribution. " +
      "Remove the trailer and record AI usage in the PR description instead.\n",
  );
  process.exit(2);
}
process.exit(0);
