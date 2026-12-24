import { z } from "zod";

/**
 * A picture as content refers to it: the uploaded file's id and its size in
 * pixels. The size travels with the id so the page can keep the picture's
 * place free before it loads (no layout shift) without another query.
 */
export const contentImageSchema = z.object({
  id: z.uuid(),
  width: z.number().int().min(1).max(20_000),
  height: z.number().int().min(1).max(20_000),
});

export type ContentImage = z.output<typeof contentImageSchema>;

/** The description read aloud by screen readers. Empty: the picture is decoration only. */
const MAX_IMAGE_ALT = 300;

/** Part of every translation. Optional even when published; drafts saved before Phase 7b lack it. */
export const imageAltSchema = z.string().max(MAX_IMAGE_ALT).default("");

/** The picture of a project or post: none by default, also in drafts saved before Phase 7b. */
export const optionalImageSchema = contentImageSchema.nullable().default(null);

/** A picture as read from a JSON column; a broken one throws (500 + log). */
export function readContentImage(value: unknown): ContentImage | null {
  return contentImageSchema.nullable().parse(value);
}
