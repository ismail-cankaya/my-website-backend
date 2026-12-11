// npm run e2e:prepare — run with .env.e2e (see .env.e2e.example).
// Brings the end-to-end database to the latest migration, empties it, fills it
// with the sample content and opens the admin account the tests sign in with.
import { execSync } from "node:child_process";

import { runCommand } from "../../src/cli/runCommand.js";
import { prisma } from "../../src/database/prisma.js";
import { createAdmin } from "../../src/modules/users/users.service.js";
import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { resetDatabase } from "../integration/resetDatabase.js";

// Guard: this script empties every table, so it refuses any database whose
// name does not end in "_e2e" (e.g. the development database).
function assertE2eDatabase(databaseUrl: string | undefined): void {
  const databaseName = databaseUrl ? new URL(databaseUrl).pathname.slice(1) : "";

  if (!databaseName.endsWith("_e2e")) {
    throw new Error('.env.e2e: DATABASE_URL must point to a database ending in "_e2e"');
  }
}

function readSetting(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`.env.e2e: ${name} is missing`);
  return value;
}

await runCommand(async () => {
  assertE2eDatabase(process.env.DATABASE_URL);
  const email = readSetting("E2E_ADMIN_EMAIL");
  const password = readSetting("E2E_ADMIN_PASSWORD");

  execSync("npx prisma migrate deploy", { stdio: "inherit" });
  await resetDatabase();
  await seedDatabase(prisma);
  await createAdmin({ email, name: "E2E Admin", password });

  return `End-to-end database ready, admin: ${email}`;
});
