/**
 * Runs the shared repository contract suites (#32) against PostgreSQL through
 * Prisma (#44). Needs TEST_DATABASE_URL pointing at a throwaway database with
 * the migrations applied (`DATABASE_URL=$TEST_DATABASE_URL npm run db:migrate`);
 * every test empties all tables. Skipped when TEST_DATABASE_URL is not set.
 */
import { afterAll, describe } from "vitest";
import type { PrismaClient } from "@/infra/prisma/generated/client";
import { createPrismaClient } from "@/infra/prisma/client";
import { PrismaTaskRepository } from "@/infra/prisma/prisma-task-repository";
import { PrismaTeamRepository } from "@/infra/prisma/prisma-team-repository";
import { describeTaskRepositoryContract } from "../contract/task-repository.contract";
import { describeTeamRepositoryContract } from "../contract/team-repository.contract";

const url = process.env.TEST_DATABASE_URL;
let prisma: PrismaClient | undefined;

async function emptyDatabase(): Promise<PrismaClient> {
  prisma ??= createPrismaClient(url ?? "");
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Feedback", "Version", "Comment", "Task", "ChecklistTemplate", "Membership", "Team", "User" CASCADE',
  );
  return prisma;
}

describe.runIf(url)("Prisma repositories (PostgreSQL)", () => {
  afterAll(async () => {
    await prisma?.$disconnect();
  });

  describeTaskRepositoryContract(
    "prisma",
    async () => new PrismaTaskRepository(await emptyDatabase()),
  );
  describeTeamRepositoryContract(
    "prisma",
    async () => new PrismaTeamRepository(await emptyDatabase()),
  );
});
