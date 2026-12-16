/** Helpers for the runRound tests (#45). Not a *.test.ts file. */
import type {
  AgentId,
  AgentProvider,
  ItemVerdict,
  ReviewInput,
  Task,
  WriteInput,
} from "@/domain/ports";
import type { RunRoundDeps } from "@/domain/rounds";
import { createWorkflow } from "@/domain/workflow";

export const NOW = "2026-12-14T12:00:00.000Z";

export function newTask(
  overrides: Partial<Task> = {},
  maxRevisions?: number,
): Task {
  return {
    id: "task-1",
    teamId: "team-1",
    ownerId: "user-owner",
    title: "README for ClaudeX",
    checklist: [
      { id: "item-1", text: "Under 300 words" },
      { id: "item-2", text: "Has a setup section" },
    ],
    roleMode: { kind: "alternate", first: "claude" },
    workflow: createWorkflow({
      description: "Write a README",
      acceptanceCriteria: ["Under 300 words", "Has a setup section"],
      maxRevisions,
    }),
    versions: [],
    comments: [],
    createdAt: "2026-12-14T10:00:00.000Z",
    updatedAt: "2026-12-14T10:00:00.000Z",
    ...overrides,
  };
}

type Call =
  | { readonly kind: "write"; readonly input: WriteInput }
  | { readonly kind: "review"; readonly input: ReviewInput };

/** An AgentProvider whose answers are scripted per call and that records every call. */
export class ScriptedProvider implements AgentProvider {
  readonly calls: Call[] = [];

  constructor(
    readonly agent: AgentId,
    private readonly script: {
      write?: (input: WriteInput) => string;
      review?: (input: ReviewInput) => readonly ItemVerdict[];
    } = {},
  ) {}

  async write(input: WriteInput): Promise<{ readonly content: string }> {
    this.calls.push({ kind: "write", input });
    const write = this.script.write ?? ((i) => `${this.agent} v${i.round}`);
    return { content: write(input) };
  }

  async review(
    input: ReviewInput,
  ): Promise<{ readonly verdicts: readonly ItemVerdict[] }> {
    this.calls.push({ kind: "review", input });
    const review =
      this.script.review ??
      ((i) =>
        i.checklist.map((item) => ({
          itemId: item.id,
          pass: true,
          reason: "ok",
        })));
    return { verdicts: review(input) };
  }
}

export function scriptedDeps(
  claude = new ScriptedProvider("claude"),
  codex = new ScriptedProvider("codex"),
): RunRoundDeps & {
  readonly claude: ScriptedProvider;
  readonly codex: ScriptedProvider;
} {
  return { agents: { claude, codex }, now: () => NOW, claude, codex };
}
