import type {
  AgentProviders,
  TaskRepository,
  TeamRepository,
} from "@/domain/ports";
import { selectAgentProviders } from "@/infra/agents/select-agents";
import { InMemoryTaskRepository } from "@/infra/fakes/in-memory-task-repository";
import { InMemoryTeamRepository } from "@/infra/fakes/in-memory-team-repository";
import { createPrismaClient } from "@/infra/prisma/client";
import { PrismaTaskRepository } from "@/infra/prisma/prisma-task-repository";
import { PrismaTeamRepository } from "@/infra/prisma/prisma-team-repository";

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
 * Repositories: Prisma + PostgreSQL when DATABASE_URL is set (#44), otherwise
 * the in-memory fakes. Agents come from selectAgentProviders (#45): demo
 * unless APP_MODE=live and a key is set.
 */
export function createContainer(
  env: Readonly<Record<string, string | undefined>> = process.env,
): Container {
  const databaseUrl = env.DATABASE_URL?.trim();
  const repositories = databaseUrl
    ? prismaRepositories(databaseUrl)
    : {
        tasks: new InMemoryTaskRepository(),
        teams: new InMemoryTeamRepository(),
      };
  return {
    ...repositories,
    agents: selectAgentProviders(env),
    now: () => new Date().toISOString(),
  };
}

function prismaRepositories(databaseUrl: string) {
  const prisma = createPrismaClient(databaseUrl);
  return {
    tasks: new PrismaTaskRepository(prisma),
    teams: new PrismaTeamRepository(prisma),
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
