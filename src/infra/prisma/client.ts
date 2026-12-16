import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/infra/prisma/generated/client";

/** A Prisma client for PostgreSQL. The connection string comes from the caller (env), never from code. */
export function createPrismaClient(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}
