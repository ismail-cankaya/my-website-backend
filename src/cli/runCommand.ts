import { prisma } from "../database/prisma.js";

/**
 * Runs one command-line task: prints its result, or its error and exit code 1,
 * and always closes the database connection so the process can end.
 */
export async function runCommand(task: () => Promise<string>): Promise<void> {
  try {
    const message = await task();
    process.stdout.write(`${message}\n`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}
