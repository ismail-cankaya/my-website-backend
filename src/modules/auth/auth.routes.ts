import { Router } from "express";

import { createLoginRateLimit } from "../../shared/middleware/rateLimit.js";
import { requireAuth } from "../../shared/middleware/requireAuth.js";
import { validate } from "../../shared/middleware/validate.js";
import { showMe, signIn, signOut } from "./auth.controller.js";
import { loginBodySchema } from "./auth.schema.js";

/**
 * A function, not a shared router: the login rate limit keeps a counter, and
 * every app (every test) must start with its own.
 */
export function createAuthRouter(): Router {
  const authRouter = Router();

  // The rate limit runs first, so even malformed attempts are counted.
  authRouter.post("/login", createLoginRateLimit(), validate({ body: loginBodySchema }), signIn);
  authRouter.post("/logout", signOut);
  authRouter.get("/me", requireAuth, showMe);

  return authRouter;
}
