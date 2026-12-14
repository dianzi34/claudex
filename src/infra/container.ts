import type {
  AgentProviders,
  TaskRepository,
  TeamRepository,
} from "@/domain/ports";
import { DemoAgentProvider } from "@/infra/fakes/demo-agent-provider";
import { InMemoryTaskRepository } from "@/infra/fakes/in-memory-task-repository";
import { InMemoryTeamRepository } from "@/infra/fakes/in-memory-team-repository";

export interface Container {
  readonly tasks: TaskRepository;
  readonly teams: TeamRepository;
  readonly agents: AgentProviders;
  /** Current time as ISO 8601; injected so use cases and tests stay deterministic. */
  readonly now: () => string;
}

export type AppMode = "demo" | "live";

export function appMode(
  env: Readonly<Record<string, string | undefined>>,
): AppMode {
  return env.APP_MODE === "live" ? "live" : "demo";
}

/**
 * The single place that picks implementations (PLAN Section 2).
 * Day 0: always the in-memory fakes and the demo agents. #44 switches
 * repositories to Prisma when DATABASE_URL is set; #45 adds the live agents.
 */
export function createContainer(): Container {
  return {
    tasks: new InMemoryTaskRepository(),
    teams: new InMemoryTeamRepository(),
    agents: {
      claude: new DemoAgentProvider("claude"),
      codex: new DemoAgentProvider("codex"),
    },
    now: () => new Date().toISOString(),
  };
}

const globalForContainer = globalThis as unknown as {
  claudexContainer?: Container;
};

/** One container per server process (kept across dev hot reloads). */
export function getContainer(): Container {
  globalForContainer.claudexContainer ??= createContainer();
  return globalForContainer.claudexContainer;
}
