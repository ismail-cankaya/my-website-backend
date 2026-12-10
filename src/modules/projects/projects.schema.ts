import { z } from "zod";

import { localeSchema } from "../../shared/locale.js";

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
  slug: z.string().min(1).max(200),
});

export const projectQuerySchema = z.object({
  locale: localeSchema,
});
