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

/**
 * A slug the site may publish: lower-case letters (no Turkish letters, which
 * browsers show as %C4%9F), digits and single hyphens, e.g. "gorev-takibi".
 * Drafts may hold anything; this rule applies when publishing.
 */
export const publishedSlugSchema = z
  .string()
  .max(200)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, digits and single hyphens");
