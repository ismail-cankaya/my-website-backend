import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";

// The driver adapter: Prisma talks to PostgreSQL through the `pg` package.
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

/**
 * The one database client of the app (Singleton). It keeps a pool of
 * connections and reuses them; only *.repository.ts files and the seed use it.
 */
export const prisma = new PrismaClient({ adapter });
