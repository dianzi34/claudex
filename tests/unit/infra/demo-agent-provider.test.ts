import { describe, expect, it } from "vitest";
import { DemoAgentProvider } from "@/infra/fakes/demo-agent-provider";

const checklist = [
  { id: "a", text: "Under 300 words" },
  { id: "b", text: "Has a setup section" },
];
const base = { description: "Write a README", checklist };

describe("DemoAgentProvider", () => {
  it("reports which agent it is", () => {
    expect(new DemoAgentProvider("codex").agent).toBe("codex");
  });

  it("writes a deterministic first draft that names the agent and the round", async () => {
    const claude = new DemoAgentProvider("claude");
    const first = await claude.write({ ...base, round: 0, previous: null });
    expect(first).toEqual(
      await claude.write({ ...base, round: 0, previous: null }),
    );
    expect(first.content).toContain("Claude draft, version 0");
    expect(first.content).toContain("Covers: Has a setup section");
    expect(first.content).not.toContain("Revised to address");
  });

  it("mentions the failed items when revising", async () => {
    const { content } = await new DemoAgentProvider("codex").write({
      ...base,
      round: 1,
      previous: {
        content: "draft",
        verdicts: [
          { itemId: "a", pass: true, reason: "ok" },
          { itemId: "b", pass: false, reason: "missing setup" },
        ],
      },
    });
    expect(content).toContain("Codex draft, version 1");
    expect(content).toContain("- b: missing setup");
    expect(content).not.toContain("- a: ok");
  });

  it("fails only the last item when reviewing version 0", async () => {
    const { verdicts } = await new DemoAgentProvider("codex").review({
      ...base,
      round: 0,
      content: "x",
    });
    expect(verdicts.map((v) => [v.itemId, v.pass])).toEqual([
      ["a", true],
      ["b", false],
    ]);
    expect(verdicts.every((v) => v.reason.trim() !== "")).toBe(true);
  });

  it("passes every item from version 1 on", async () => {
    const { verdicts } = await new DemoAgentProvider("claude").review({
      ...base,
      round: 1,
      content: "x",
    });
    expect(verdicts).toHaveLength(2);
    expect(verdicts.every((v) => v.pass)).toBe(true);
  });
});
