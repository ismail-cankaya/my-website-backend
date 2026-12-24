import express, { Router } from "express";

import { requireAuth } from "./auth/requireAuth.js";
import { messagesAdminRouter } from "./contact/contact.admin.routes.js";
import { mediaAdminRouter } from "./media/media.admin.routes.js";
import { postsAdminRouter } from "./posts/posts.admin.routes.js";
import { profileAdminRouter } from "./profile/profile.admin.routes.js";
import { projectsAdminRouter } from "./projects/projects.admin.routes.js";

// A post's body in two languages can pass 100 KB; admin requests may carry up to 1 MB.
const ADMIN_BODY_LIMIT = "1mb";

/**
 * Everything under /api/v1/admin. The session is checked once, here, before
 * any admin route: a route cannot be left unprotected by forgetting it.
 * The check also comes before the body is read, so without a session no one
 * can make the server parse a 1 MB body.
 */
export function createAdminRouter(): Router {
  const adminRouter = Router();

  adminRouter.use(requireAuth);
  adminRouter.use(express.json({ limit: ADMIN_BODY_LIMIT }));

  adminRouter.use("/projects", projectsAdminRouter);
  adminRouter.use("/posts", postsAdminRouter);
  adminRouter.use("/media", mediaAdminRouter);
  adminRouter.use("/messages", messagesAdminRouter);
  adminRouter.use("/profile", profileAdminRouter);

  return adminRouter;
}
