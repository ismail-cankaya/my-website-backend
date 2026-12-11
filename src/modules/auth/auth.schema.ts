import { z } from "zod";

import { MAX_PASSWORD_LENGTH } from "../users/users.service.js";

// POST /auth/login. Upper limits keep a huge body from being hashed (argon2 is slow on purpose).
export const loginBodySchema = z.object({
  email: z.string().trim().max(254).pipe(z.email()),
  password: z.string().min(1).max(MAX_PASSWORD_LENGTH),
});
