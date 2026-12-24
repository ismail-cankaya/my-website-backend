import { z } from "zod";

import { MockVisual } from "../generated/prisma/enums.js";
import { contentImageSchema } from "./image.schema.js";

// The post body as JSON, in exactly the shape the site can draw
// (my-website-frontend: src/features/posts/types.ts → PostBody). The Tiptap
// editor (Phase 6) produces it; anything the site cannot draw is refused here,
// before it reaches the database.

// Addresses a link may point to. Same rule as the frontend's isSafeHref
// (src/features/posts/components/RichText.tsx): a link must never run code.
const SAFE_LINK_PREFIXES = ["https://", "http://", "mailto:", "/"];

// "//evil.example" and "/\evil.example" look like same-site paths, but browsers
// open them as another site's address.
const OTHER_SITE_PREFIXES = ["//", "/\\"];

export function isSafeHref(href: string): boolean {
  const hasSafePrefix = SAFE_LINK_PREFIXES.some((prefix) => href.startsWith(prefix));
  const pointsToOtherSite = OTHER_SITE_PREFIXES.some((prefix) => href.startsWith(prefix));

  return hasSafePrefix && !pointsToOtherSite;
}

// Zod objects drop keys they do not know: the attributes Tiptap adds and the
// site does not use (textAlign: null, target: null…) never reach the database.

const linkMarkSchema = z.object({
  type: z.literal("link"),
  attrs: z.object({
    href: z
      .string()
      .max(2000)
      .refine(isSafeHref, "A link must start with https://, http://, mailto: or /"),
  }),
});

const markSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bold") }),
  z.object({ type: z.literal("italic") }),
  z.object({ type: z.literal("code") }),
  linkMarkSchema,
]);

const textSchema = z.object({
  type: z.literal("text"),
  text: z.string().min(1).max(10_000),
  marks: z.array(markSchema).max(10).optional(),
});

// Inline content of a block. Tiptap leaves `content` out of an empty block.
const textListSchema = z.array(textSchema).max(1000);

const paragraphSchema = z.object({
  type: z.literal("paragraph"),
  content: textListSchema.optional(),
});

const paragraphListSchema = z.array(paragraphSchema).max(200).default([]);

const headingSchema = z.object({
  type: z.literal("heading"),
  // Level 1 is the page title; a post's own headings start at 2.
  attrs: z.object({ level: z.union([z.literal(2), z.literal(3)]) }),
  content: textListSchema.default([]),
});

// Tiptap writes `language: null` when no language is chosen. The site's shape
// has no null: the attribute is left out instead.
const codeBlockSchema = z
  .object({
    type: z.literal("codeBlock"),
    attrs: z.object({ language: z.string().max(40).nullish() }).optional(),
    content: textListSchema.optional(),
  })
  .transform(({ attrs, ...node }) =>
    attrs?.language ? { ...node, attrs: { language: attrs.language } } : node,
  );

const listItemSchema = z.object({
  type: z.literal("listItem"),
  content: paragraphListSchema,
});

const listItemsSchema = z.array(listItemSchema).max(200).default([]);

const figureSchema = z.object({
  type: z.literal("figure"),
  attrs: z.object({
    visual: z.enum(MockVisual),
    caption: z.string().max(300),
    // An uploaded picture, shown instead of the drawing, and its description.
    // Left out when there is none.
    image: contentImageSchema.optional(),
    alt: z.string().max(300).optional(),
  }),
});

const blockSchema = z.union([
  paragraphSchema,
  headingSchema,
  z.object({ type: z.literal("blockquote"), content: paragraphListSchema }),
  codeBlockSchema,
  z.object({ type: z.literal("bulletList"), content: listItemsSchema }),
  z.object({ type: z.literal("orderedList"), content: listItemsSchema }),
  z.object({ type: z.literal("callout"), content: paragraphListSchema }),
  figureSchema,
]);

export const richTextSchema = z.object({
  type: z.literal("doc"),
  content: z.array(blockSchema).max(2000).default([]),
});

export type RichText = z.output<typeof richTextSchema>;

type TextNode = z.output<typeof textSchema>;
type Block = RichText["content"][number];

function hasVisibleText(nodes: TextNode[] | undefined): boolean {
  return (nodes ?? []).some((node) => node.text.trim() !== "");
}

function isBlankBlock(block: Block): boolean {
  switch (block.type) {
    case "figure":
      return false;
    case "paragraph":
    case "heading":
    case "codeBlock":
      return !hasVisibleText(block.content);
    case "blockquote":
    case "callout":
      return block.content.every((paragraph) => !hasVisibleText(paragraph.content));
    case "bulletList":
    case "orderedList":
      return block.content.every((item) =>
        item.content.every((paragraph) => !hasVisibleText(paragraph.content)),
      );
  }
}

/** True when the body shows nothing: no visible text and no picture (an empty editor). */
export function isBlankRichText(body: RichText): boolean {
  return body.content.every(isBlankBlock);
}
