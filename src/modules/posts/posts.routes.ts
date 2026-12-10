import { Router } from "express";

import { validate } from "../../shared/middleware/validate.js";
import { showPost, showPosts } from "./posts.controller.js";
import { listPostsQuerySchema, postParamsSchema, postQuerySchema } from "./posts.schema.js";

// Public, read-only: only published posts ever leave these routes.
export const postsRouter = Router();

postsRouter.get("/", validate({ query: listPostsQuerySchema }), showPosts);
postsRouter.get("/:slug", validate({ params: postParamsSchema, query: postQuerySchema }), showPost);
