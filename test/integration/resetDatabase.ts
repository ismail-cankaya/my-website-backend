import { prisma } from "../../src/database/prisma.js";

/**
 * Empties every content table. CASCADE also empties the tables that point to
 * Project and Post (translations, metrics), so each test starts from zero.
 */
export async function resetDatabase(): Promise<void> {
  await prisma.$executeRaw`TRUNCATE TABLE "Project", "Post", "User" CASCADE`;
}
