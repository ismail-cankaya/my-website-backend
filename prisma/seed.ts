import { prisma } from "../src/database/prisma.js";
import { logger } from "../src/shared/logger.js";
import { seedDatabase } from "./seed-data/seedDatabase.js";

// Entry point of `npm run db:seed` (prisma.config.ts → migrations.seed).
// The work happens in seed-data/seedDatabase.ts, so tests can call it directly.
try {
  const summary = await seedDatabase(prisma);
  logger.info(summary, "Database seeded");
} finally {
  await prisma.$disconnect();
}
