import { prisma } from "../src/database/prisma.js";
import { logger } from "../src/shared/logger.js";
import { seedDatabase } from "./seed-data/seedDatabase.js";

// Entry point of `npm run db:seed` (prisma.config.ts → migrations.seed).
// The work happens in seed-data/seedDatabase.ts, so tests can call it directly.
// The samples replace every project and post, so they must never meet live content.
if (process.env.NODE_ENV === "production") {
  throw new Error("db:seed deletes all content; it does not run in production");
}

try {
  const summary = await seedDatabase(prisma);
  logger.info(summary, "Database seeded");
} finally {
  await prisma.$disconnect();
}
