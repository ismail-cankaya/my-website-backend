import { z } from "zod";

import { localeSchema } from "../../shared/locale.js";
import { slugSchema } from "../../shared/slug.js";

// GET /projects?locale=tr&featured=true
export const listProjectsQuerySchema = z.object({
  locale: localeSchema,
  // Query values are text: only "true" and "false" are accepted, then turned into a boolean.
  featured: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

// GET /projects/:slug?locale=tr
export const projectParamsSchema = z.object({
  slug: slugSchema,
});

export const projectQuerySchema = z.object({
  locale: localeSchema,
});
