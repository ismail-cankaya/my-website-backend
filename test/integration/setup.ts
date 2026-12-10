import { execSync } from "node:child_process";
import { loadTestEnv } from "./testEnv.js";

/**
 * Vitest global setup: runs once, before the integration test files.
 * Brings the test database up to the latest migration.
 */
export default function setup(): void {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, ...loadTestEnv() },
    stdio: "inherit",
  });
}
