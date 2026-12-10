import { parseArgs } from "node:util";

type AdminField = "email" | "name";

export type AdminArgs = { email: string; name?: string };

/**
 * Reads --email and --name from the command line:
 *   npm run admin:create -- --email admin@example.com --name "Ad Soyad"
 * The password is never an argument: it would stay in the shell history.
 */
export function parseAdminArgs(argv: string[], required: AdminField[]): AdminArgs {
  const { values } = parseArgs({
    args: argv,
    options: { email: { type: "string" }, name: { type: "string" } },
  });

  const email = values.email?.trim();
  const name = values.name?.trim();

  if (!email) throw new Error("Missing --email");
  if (required.includes("name") && !name) throw new Error("Missing --name");

  return name ? { email, name } : { email };
}
