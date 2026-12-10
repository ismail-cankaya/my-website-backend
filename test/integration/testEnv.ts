import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const ENV_FILE = ".env.test";

// Guard: the integration tests empty every table, so they refuse any database
// whose name does not end in "_test" (e.g. the development database).
function assertTestDatabase(databaseUrl: string | undefined): void {
  const databaseName = databaseUrl ? new URL(databaseUrl).pathname.slice(1) : "";

  if (!databaseName.endsWith("_test")) {
    throw new Error(`${ENV_FILE}: DATABASE_URL must point to a database ending in "_test"`);
  }
}

function isDefined(entry: [string, string | undefined]): entry is [string, string] {
  return entry[1] !== undefined;
}

/** Reads .env.test: the settings integration tests run with. */
export function loadTestEnv(): Record<string, string> {
  if (!existsSync(ENV_FILE)) {
    throw new Error(`Missing ${ENV_FILE}: copy .env.test.example to ${ENV_FILE}`);
  }

  const testEnv = parseEnv(readFileSync(ENV_FILE, "utf8"));
  assertTestDatabase(testEnv.DATABASE_URL);

  return Object.fromEntries(Object.entries(testEnv).filter(isDefined));
}
