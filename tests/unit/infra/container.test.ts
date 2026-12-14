import { describe, expect, it } from "vitest";
import { appMode, createContainer, getContainer } from "@/infra/container";
import { AgentError } from "@/domain/ports";

describe("container", () => {
  it("defaults to demo mode unless APP_MODE is live", () => {
    expect(appMode({})).toBe("demo");
    expect(appMode({ APP_MODE: "demo" })).toBe("demo");
    expect(appMode({ APP_MODE: "something" })).toBe("demo");
    expect(appMode({ APP_MODE: "live" })).toBe("live");
  });

  it("wires demo agents for both agent ids and working repositories", async () => {
    const c = createContainer();
    expect(c.agents.claude.agent).toBe("claude");
    expect(c.agents.codex.agent).toBe("codex");
    expect(await c.tasks.listByTeam("t")).toEqual([]);
    expect(await c.teams.listMembers("t")).toEqual([]);
    expect(c.now()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });

  it("returns the same container on every call", () => {
    expect(getContainer()).toBe(getContainer());
  });
});

describe("AgentError", () => {
  it("carries the failing agent and a name", () => {
    const error = new AgentError("codex", "timeout");
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("AgentError");
    expect(error.agent).toBe("codex");
    expect(error.message).toBe("timeout");
  });
});
