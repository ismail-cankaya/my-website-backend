import express, { Router } from "express";

import { env } from "../config/env.js";
import { createRequireSameOrigin } from "../shared/middleware/requireSameOrigin.js";
import { createAdminRouter } from "./admin.router.js";

import { createAuthRouter } from "./auth/auth.routes.js";
import { createContactRouter } from "./contact/contact.routes.js";
import { healthRouter } from "./health/health.routes.js";
import { mediaRouter } from "./media/media.routes.js";
import { postsRouter } from "./posts/posts.routes.js";
import { profileRouter } from "./profile/profile.routes.js";
import { projectsRouter } from "./projects/projects.routes.js";

// Public requests and sign-in never need more than this.
const PUBLIC_BODY_LIMIT = "100kb";

/**
 * Every feature module mounts its routes here; app.ts serves them under /api/v1.
 * A function, not a shared object: each app gets its own routers, so state
 * inside a router (the login rate limit) is never shared between two apps.
 */
export function createApiRouter(): Router {
  const apiRouter = Router();

  // Before anything else: writes to admin and auth routes must come from the
  // site itself (CSRF guard), checked before a session is read or a body parsed.
  apiRouter.use(["/admin", "/auth"], createRequireSameOrigin(new URL(env.FRONTEND_URL).origin));

  // First, with its own session check and its own (larger) body limit.
  apiRouter.use("/admin", createAdminRouter());

  // Every other route reads JSON bodies up to 100 KB.
  apiRouter.use(express.json({ limit: PUBLIC_BODY_LIMIT }));
  apiRouter.use("/health", healthRouter);
  apiRouter.use("/projects", projectsRouter);
  apiRouter.use("/posts", postsRouter);
  apiRouter.use("/media", mediaRouter);
  apiRouter.use("/profile", profileRouter);
  apiRouter.use("/contact", createContactRouter());
  apiRouter.use("/auth", createAuthRouter());

  return apiRouter;
}
