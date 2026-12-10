import { z } from "zod";

import { localeSchema } from "../../shared/locale.js";
import { slugSchema } from "../../shared/slug.js";

export const MAX_PAGE_SIZE = 50;

// GET /posts?locale=tr&type=blog&page=1&pageSize=12
export const listPostsQuerySchema = z.object({
  locale: localeSchema,
  type: z.enum(["blog", "news"]).optional(),
  // Query values are text: "2" becomes 2; "abc", 0, -1 and 2.5 are refused.
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(12),
});

// GET /posts/:slug?locale=tr
export const postParamsSchema = z.object({
  slug: slugSchema,
});

export const postQuerySchema = z.object({
  locale: localeSchema,
});
