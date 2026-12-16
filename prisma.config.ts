import { defineConfig } from "prisma/config";

// DATABASE_URL comes only from the environment (.env.local or CI secrets),
// never from a committed file. `prisma generate` works without it.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
