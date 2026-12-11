import { z } from "zod";

import { postDraftContentSchema } from "./posts.draft.schema.js";
import { MAX_PAGE_SIZE } from "./posts.schema.js";

// GET /admin/posts?type=news&status=draft&page=1&pageSize=20
export const listAdminPostsQuerySchema = z.object({
  type: z.enum(["blog", "news"]).optional(),
  status: z.enum(["draft", "published", "unpublished"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
});

// POST /admin/posts: a new draft, possibly half written. The panel sets the
// type from the button ("new blog post" / "new news").
export const createPostBodySchema = z.object({
  content: postDraftContentSchema,
});

// PUT /admin/posts/:id: the whole form, and the version the admin started from.
export const savePostBodySchema = z.object({
  version: z.number().int().min(1),
  content: postDraftContentSchema,
});
