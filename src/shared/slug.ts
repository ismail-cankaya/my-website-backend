import { z } from "zod";

/**
 * A slug as it arrives in an address (/projects/:slug). Any letter is allowed
 * (Turkish slugs too); control characters are not: PostgreSQL rejects the NUL
 * character outright, and none of them can appear in a real slug.
 */
export const slugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^\P{Cc}+$/u, "Slug must not contain control characters");
