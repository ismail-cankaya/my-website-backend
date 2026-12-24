import { z } from "zod";

import { MockVisual } from "../../generated/prisma/enums.js";
import { imageAltSchema, optionalImageSchema } from "../../shared/image.schema.js";
import { isBlankRichText, richTextSchema } from "../../shared/richText.schema.js";
import { publishedSlugSchema } from "../../shared/slug.js";

// A post's draft is checked twice, like a project's (projects.draft.schema.ts):
// loosely when saved (half-written work is fine), strictly when published.
// The body is always checked in full: the editor only produces valid documents,
// so an invalid one is an error even in a draft.

// The longest text each field may hold, in characters.
const MAX = { slug: 200, title: 200, excerpt: 500, author: 100, tag: 40 } as const;
const MAX_TAGS = 10;

const postTypeSchema = z.enum(["blog", "news"]);

function draftText(max: number) {
  return z.string().max(max);
}

// Publishing: trimmed, and not empty ("   " counts as empty).
function requiredText(max: number) {
  return z.string().trim().min(1, "Required").max(max);
}

const draftTranslationSchema = z.object({
  slug: draftText(MAX.slug),
  title: draftText(MAX.title),
  excerpt: draftText(MAX.excerpt),
  author: draftText(MAX.author),
  tags: z.array(draftText(MAX.tag)).max(MAX_TAGS),
  body: richTextSchema,
  imageAlt: imageAltSchema,
});

const publishTranslationSchema = z.object({
  slug: publishedSlugSchema,
  title: requiredText(MAX.title),
  excerpt: requiredText(MAX.excerpt),
  author: requiredText(MAX.author),
  tags: z.array(requiredText(MAX.tag)).max(MAX_TAGS),
  // An empty editor ([{ type: "paragraph" }]) is a valid document, but not a post.
  body: richTextSchema.refine((body) => !isBlankRichText(body), "Required"),
  imageAlt: imageAltSchema,
});

export const postDraftContentSchema = z.object({
  // Chosen when the post is created ("new blog post" / "new news"); it may change later.
  type: postTypeSchema,
  cover: z.enum(MockVisual).nullable(),
  image: optionalImageSchema,
  translations: z.object({ tr: draftTranslationSchema, en: draftTranslationSchema }),
});

export const postPublishSchema = z
  .object({
    type: postTypeSchema,
    // One of the two is enough (see refine below).
    cover: z.enum(MockVisual).nullable(),
    image: optionalImageSchema,
    translations: z.object({ tr: publishTranslationSchema, en: publishTranslationSchema }),
  })
  .refine((content) => content.cover !== null || content.image !== null, {
    path: ["cover"],
    message: "Required",
    // Also checked when other fields are wrong, so every missing field is listed at once.
    when: () => true,
  });

export type PostDraftContent = z.output<typeof postDraftContentSchema>;
export type PublishablePost = z.output<typeof postPublishSchema>;
