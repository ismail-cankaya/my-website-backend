import { z } from "zod";

// POST /auth/login. Upper limits keep a huge body from being hashed (argon2 is slow on purpose).
export const loginBodySchema = z.object({
  email: z.string().trim().max(254).pipe(z.email()),
  password: z.string().min(1).max(1024),
});
