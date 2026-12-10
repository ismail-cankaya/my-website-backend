import { Router } from "express";

import { publishBodySchema } from "../../shared/drafts.js";
import { idParamsSchema } from "../../shared/id.js";
import { validate } from "../../shared/middleware/validate.js";
import {
  addPost,
  discardChanges,
  publish,
  removePost,
  showAdminPost,
  showAdminPosts,
  unpublish,
  updatePost,
} from "./posts.admin.controller.js";
import {
  createPostBodySchema,
  listAdminPostsQuerySchema,
  savePostBodySchema,
} from "./posts.admin.schema.js";

// /api/v1/admin/posts. The admin router has already checked the session.
export const postsAdminRouter = Router();

postsAdminRouter.get("/", validate({ query: listAdminPostsQuerySchema }), showAdminPosts);
postsAdminRouter.post("/", validate({ body: createPostBodySchema }), addPost);
postsAdminRouter.get("/:id", validate({ params: idParamsSchema }), showAdminPost);
postsAdminRouter.put(
  "/:id",
  validate({ params: idParamsSchema, body: savePostBodySchema }),
  updatePost,
);
postsAdminRouter.delete("/:id", validate({ params: idParamsSchema }), removePost);
postsAdminRouter.post(
  "/:id/publish",
  validate({ params: idParamsSchema, body: publishBodySchema }),
  publish,
);
postsAdminRouter.post("/:id/unpublish", validate({ params: idParamsSchema }), unpublish);
postsAdminRouter.post("/:id/discard", validate({ params: idParamsSchema }), discardChanges);
