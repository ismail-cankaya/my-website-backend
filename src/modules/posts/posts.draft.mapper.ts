import { Prisma, type MockVisual, type PostType } from "../../generated/prisma/client.js";
import { toDraftState } from "../../shared/drafts.js";
import { readContentImage, type ContentImage } from "../../shared/image.schema.js";
import { LOCALES, type Locale } from "../../shared/locale.js";
import { richTextSchema } from "../../shared/richText.schema.js";
import type { PostDraftRecord } from "./postDrafts.repository.js";
import type { AdminPost, AdminPostSummary } from "./posts.admin.types.js";
import {
  postDraftContentSchema,
  type PostDraftContent,
  type PublishablePost,
} from "./posts.draft.schema.js";
import { toPostType, toPostTypeName } from "./posts.mapper.js";
import type { PostRecord } from "./posts.repository.js";

// The published rows of one post, ready for Prisma.
export type PostRows = {
  post: { type: PostType; cover: MockVisual; image: ContentImage | typeof Prisma.DbNull };
  translations: Prisma.PostTranslationCreateManyPostInput[];
};

type TranslationText = PostDraftContent["translations"][Locale];

const EMPTY_TRANSLATION: TranslationText = {
  slug: "",
  title: "",
  excerpt: "",
  author: "",
  tags: [],
  body: { type: "doc", content: [] },
  imageAlt: "",
};

/** Draft → published rows. Only a draft that passed the publish check gets here. */
export function toPostRows(content: PublishablePost): PostRows {
  return {
    post: {
      type: toPostType(content.type),
      // A post with a picture may have no drawing: any drawing will do as its stand-in.
      cover: content.cover ?? "code",
      image: content.image ?? Prisma.DbNull,
    },
    translations: LOCALES.map((locale) => ({ locale, ...content.translations[locale] })),
  };
}

function toTranslationText(record: PostRecord, locale: Locale): TranslationText {
  const row = record.translations.find((translation) => translation.locale === locale);
  if (!row) return EMPTY_TRANSLATION;

  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    author: row.author,
    tags: row.tags,
    // The body column is plain JSON to the database; the schema gives it its type back.
    body: richTextSchema.parse(row.body),
    imageAlt: row.imageAlt,
  };
}

/**
 * Published rows → draft ("discard changes"). A language missing from the rows
 * becomes empty text and an empty body: the draft can still be opened.
 */
export function toPostDraftContent(record: PostRecord): PostDraftContent {
  return {
    type: toPostTypeName(record.type),
    cover: record.cover,
    image: readContentImage(record.image),
    translations: { tr: toTranslationText(record, "tr"), en: toTranslationText(record, "en") },
  };
}

/** A draft as read from the database; a broken one throws (500 + log). */
export function readPostDraftContent(content: unknown): PostDraftContent {
  return postDraftContentSchema.parse(content);
}

export function toAdminPost(record: PostDraftRecord): AdminPost {
  return { ...toDraftState(record), content: readPostDraftContent(record.content) };
}

export function toAdminPostSummary(record: PostDraftRecord): AdminPostSummary {
  const { type, translations } = readPostDraftContent(record.content);

  return {
    ...toDraftState(record),
    type,
    titles: { tr: translations.tr.title, en: translations.en.title },
  };
}
