import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";

// The driver adapter: Prisma talks to PostgreSQL through the `pg` package.
// Without a connection timeout, `pg` waits for the operating system (21 s to
// 2 min) when the database host does not answer; requests would hang that long.
const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 5_000,
});

/**
 * The one database client of the app (Singleton). It keeps a pool of
 * connections and reuses them; only *.repository.ts files and the seed use it.
 */
export const prisma = new PrismaClient({ adapter });
