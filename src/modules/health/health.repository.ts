import { prisma } from "../../database/prisma.js";

/** Asks the database the smallest possible question. Throws when it cannot answer. */
export async function pingDatabase(): Promise<void> {
  await prisma.$queryRaw`SELECT 1`;
}
