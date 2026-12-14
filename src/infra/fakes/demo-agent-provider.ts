import type {
  AgentId,
  AgentProvider,
  ItemVerdict,
  ReviewInput,
  WriteInput,
} from "@/domain/ports";

const NAMES: Record<AgentId, string> = { claude: "Claude", codex: "Codex" };

/**
 * Prepared, deterministic responses for demo mode, CI and E2E (no API keys).
 * Script: the review of version 0 fails the last checklist item; every later
 * version passes. So a task with the default settings takes two rounds:
 * write → review (fail) → revise → review (pass) → awaiting the Owner.
 */
export class DemoAgentProvider implements AgentProvider {
  constructor(readonly agent: AgentId) {}

  async write(input: WriteInput): Promise<{ readonly content: string }> {
    const lines = [
      `${NAMES[this.agent]} draft, version ${input.round}`,
      "",
      `Task: ${input.description}`,
      "",
      ...input.checklist.map((item) => `- Covers: ${item.text}`),
    ];
    const failed =
      input.previous?.verdicts.filter((verdict) => !verdict.pass) ?? [];
    if (failed.length > 0) {
      lines.push(
        "",
        "Revised to address:",
        ...failed.map((v) => `- ${v.itemId}: ${v.reason}`),
      );
    }
    return { content: lines.join("\n") };
  }

  async review(
    input: ReviewInput,
  ): Promise<{ readonly verdicts: readonly ItemVerdict[] }> {
    const last = input.checklist.length - 1;
    const verdicts = input.checklist.map((item, i) =>
      input.round === 0 && i === last
        ? {
            itemId: item.id,
            pass: false,
            reason: `${NAMES[this.agent]}: "${item.text}" is not fully covered yet.`,
          }
        : {
            itemId: item.id,
            pass: true,
            reason: `${NAMES[this.agent]}: "${item.text}" is met.`,
          },
    );
    return { verdicts };
  }
}
