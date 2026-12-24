// npm run content:import -- --email admin@example.com
// Adds the owner's real projects and publishes them (site-content/projects.ts).
// The e-mail names the admin account the changes are recorded under.
import { parseAdminArgs } from "../src/cli/adminArgs.js";
import { runCommand } from "../src/cli/runCommand.js";
import { findUserByEmail } from "../src/modules/users/users.repository.js";
import { importSiteContent } from "./site-content/importSiteContent.js";

await runCommand(async () => {
  const { email } = parseAdminArgs(process.argv.slice(2), ["email"]);
  const user = await findUserByEmail(email.toLowerCase());
  if (!user) throw new Error("No admin account with this e-mail; run admin:create first");

  const { added, skipped } = await importSiteContent(user.id);
  return `Added: ${added.join(", ") || "-"}\nAlready there: ${skipped.join(", ") || "-"}`;
});
