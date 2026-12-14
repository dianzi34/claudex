#!/usr/bin/env node
// PostToolUse hook (Edit | MultiEdit | Write): format the file Claude just
// changed with the project's Prettier, so `npm run format:check` stays green.
// Skips files Prettier ignores or can't parse. Never blocks: exit 0 always.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

async function main() {
  const input = JSON.parse(readFileSync(0, "utf8") || "{}");
  const filePath = input?.tool_input?.file_path;
  if (typeof filePath !== "string") return;

  const absolute = path.resolve(projectDir, filePath);
  if (path.relative(projectDir, absolute).startsWith("..")) return; // outside the repo

  const prettier = await import(
    path.join(projectDir, "node_modules", "prettier", "index.mjs")
  );
  const info = await prettier.getFileInfo(absolute, {
    ignorePath: path.join(projectDir, ".prettierignore"),
  });
  if (info.ignored || !info.inferredParser) return;

  const source = readFileSync(absolute, "utf8");
  const options = (await prettier.resolveConfig(absolute)) ?? {};
  const formatted = await prettier.format(source, {
    ...options,
    filepath: absolute,
  });
  if (formatted !== source) {
    writeFileSync(absolute, formatted);
    process.stdout.write(
      `Prettier formatted ${path.relative(projectDir, absolute)}\n`,
    );
  }
}

main()
  .catch((error) => {
    process.stderr.write(`prettier-on-edit skipped: ${error.message}\n`);
  })
  .finally(() => process.exit(0));
