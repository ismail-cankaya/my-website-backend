// npm run admin:create -- --email admin@example.com --name "Ad Soyad"
// Opens an admin account. The password is asked for, never passed as an argument.
import { createAdmin } from "../modules/users/users.service.js";
import { parseAdminArgs } from "./adminArgs.js";
import { promptNewPassword } from "./promptPassword.js";
import { runCommand } from "./runCommand.js";

await runCommand(async () => {
  const { email, name = "" } = parseAdminArgs(process.argv.slice(2), ["email", "name"]);
  const password = await promptNewPassword();
  const admin = await createAdmin({ email, name, password });
  return `Admin account created: ${admin.email}`;
});
