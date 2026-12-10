// npm run admin:password -- --email admin@example.com
// Sets a new password. Every session opened with the old one stops working.
import { changePassword } from "../modules/users/users.service.js";
import { parseAdminArgs } from "./adminArgs.js";
import { promptNewPassword } from "./promptPassword.js";
import { runCommand } from "./runCommand.js";

await runCommand(async () => {
  const { email } = parseAdminArgs(process.argv.slice(2), ["email"]);
  const password = await promptNewPassword();
  await changePassword({ email, password });
  return `Password changed for ${email}; older sessions are signed out`;
});
