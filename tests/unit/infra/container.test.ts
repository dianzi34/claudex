import { describe, expect, it } from "vitest";
import { appMode, createContainer, getContainer } from "@/infra/container";
import { AgentError } from "@/domain/ports";
import { InMemoryTaskRepository } from "@/infra/fakes/in-memory-task-repository";
import { InMemoryTeamRepository } from "@/infra/fakes/in-memory-team-repository";
import { PrismaTaskRepository } from "@/infra/prisma/prisma-task-repository";
import { PrismaTeamRepository } from "@/infra/prisma/prisma-team-repository";

describe("container", () => {
  it("defaults to demo mode unless APP_MODE is live", () => {
    expect(appMode({})).toBe("demo");
    expect(appMode({ APP_MODE: "demo" })).toBe("demo");
    expect(appMode({ APP_MODE: "something" })).toBe("demo");
    expect(appMode({ APP_MODE: "live" })).toBe("live");
  });

  it("wires demo agents for both agent ids and working repositories", async () => {
    const c = createContainer({});
    expect(c.agents.claude.agent).toBe("claude");
    expect(c.agents.codex.agent).toBe("codex");
    expect(await c.tasks.listByTeam("t")).toEqual([]);
    expect(await c.teams.listMembers("t")).toEqual([]);
    expect(c.now()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });

  it("uses the in-memory repositories when DATABASE_URL is missing or blank", () => {
    for (const env of [{}, { DATABASE_URL: "" }, { DATABASE_URL: "  " }]) {
      const c = createContainer(env);
      expect(c.tasks).toBeInstanceOf(InMemoryTaskRepository);
      expect(c.teams).toBeInstanceOf(InMemoryTeamRepository);
    }
  });

  it("uses the Prisma repositories when DATABASE_URL is set", () => {
    // Creating the client does not connect; no query is sent here.
    const c = createContainer({
      DATABASE_URL: "postgresql://localhost:5432/claudex",
    });
    expect(c.tasks).toBeInstanceOf(PrismaTaskRepository);
    expect(c.teams).toBeInstanceOf(PrismaTeamRepository);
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
