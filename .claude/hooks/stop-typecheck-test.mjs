#!/usr/bin/env node
// Stop hook: when Claude finishes a turn, run `next typegen` + `typecheck`
// and `vitest run`. If either fails, block the stop once and tell Claude
// what failed, so it can't end its turn silently on a broken tree.
//
// - `stop_hook_active` is true when Claude is already continuing because of
//   this hook. Then we never block again (no loops); a still-failing check
//   is only reported.
// - A TDD red step fails on purpose. The message tells Claude it may stop
//   if the failures are exactly the new red tests.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const MAX_OUTPUT = 3000; // characters of output passed back to Claude
// Three steps must finish inside the hook's 180 s timeout in settings.json.
const STEP_TIMEOUT_MS = 50_000;

function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

// Run a package's own JS entry point with this Node binary: no shell, no
// `npx`/`npm` (`.cmd` shims on Windows need a shell), same result everywhere.
function run(label, bin, args) {
  const script = path.join(projectDir, "node_modules", bin);
  if (!existsSync(script)) {
    return { label, ok: false, problem: `not found (${bin})`, output: "" };
  }
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: projectDir,
    encoding: "utf8",
    env: { ...process.env, CI: "1", NO_COLOR: "1", FORCE_COLOR: "0" },
    timeout: STEP_TIMEOUT_MS,
  });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  // Couldn't start, or killed by the timeout: that's not a failing check,
  // so report it and don't block the stop with empty details.
  const problem = result.error
    ? `could not run (${result.error.message})`
    : result.signal
      ? `timed out after ${STEP_TIMEOUT_MS / 1000} s (${result.signal})`
      : null;
  return { label, ok: result.status === 0, problem, output };
}

function tail(text) {
  return text.length > MAX_OUTPUT ? `…${text.slice(-MAX_OUTPUT)}` : text;
}

const input = readInput();

if (!existsSync(path.join(projectDir, "node_modules"))) {
  process.stderr.write("stop-typecheck-test skipped: run npm install first\n");
  process.exit(0);
}

const typegen = run("next typegen", "next/dist/bin/next", ["typegen"]);
const checks = [
  run("typecheck", "typescript/bin/tsc", ["--noEmit"]),
  run("tests", "vitest/vitest.mjs", ["run"]),
];

// A step that couldn't run (missing, failed to start, timed out) is reported
// but never blocks on its own. The other steps are still judged, so a real
// type error or failing test can't slip through because another step timed out.
const problems = [typegen, ...checks].filter((step) => step.problem);
if (problems.length > 0) {
  process.stderr.write(
    problems
      .map((step) => `stop-typecheck-test: ${step.label} ${step.problem}\n`)
      .join(""),
  );
}

const failed = checks.filter((check) => !check.ok && !check.problem);

if (failed.length === 0) process.exit(0);

const details = failed
  .map((check) => `### ${check.label} failed\n${tail(check.output)}`)
  .join("\n\n");

if (input.stop_hook_active) {
  // Already told once this turn: report, don't block again.
  process.stderr.write(
    `Stop hook: ${failed.map((c) => c.label).join(" and ")} still failing.\n`,
  );
  process.exit(0);
}

process.stdout.write(
  JSON.stringify({
    decision: "block",
    reason:
      `Stop hook: ${failed.map((c) => c.label).join(" and ")} failed. ` +
      "Fix them before finishing, or, if this is an intentional TDD red " +
      "step and the only failures are the new red tests, say so to the " +
      "user and stop.\n\n" +
      details,
  }),
);
process.exit(0);
