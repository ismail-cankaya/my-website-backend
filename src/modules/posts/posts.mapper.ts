import type { PostType } from "../../generated/prisma/client.js";
import { toIsoDate } from "../../shared/date.js";
import { readContentImage } from "../../shared/image.schema.js";
import type { Locale } from "../../shared/locale.js";
import type { PostRecord, PostSummaryRecord } from "./posts.repository.js";
import type { LocalizedPost, PostSummary, PostTypeName } from "./posts.types.js";

// The one table between the database's names and the frontend's.
const POST_TYPE_NAMES: Record<PostType, PostTypeName> = { BLOG: "blog", NEWS: "news" };
const POST_TYPES: Record<PostTypeName, PostType> = { blog: "BLOG", news: "NEWS" };

export function toPostType(name: PostTypeName): PostType {
  return POST_TYPES[name];
}

export function toPostTypeName(type: PostType): PostTypeName {
  return POST_TYPE_NAMES[type];
}

type TranslationOf<Record extends PostSummaryRecord> = Record["translations"][number];

// The repository only returns posts written in every language with a date, so
// a gap here means broken data: it fails loudly (500 + log).
function pickTranslation<Record extends PostSummaryRecord>(
  record: Record,
  locale: Locale,
): TranslationOf<Record> {
  const translation = record.translations.find((item) => item.locale === locale);
  if (!translation) throw new Error(`Post ${record.id} has no "${locale}" translation`);
  return translation;
}

function getPublishedAt(record: PostSummaryRecord): string {
  if (!record.publishedAt) throw new Error(`Post ${record.id} has no publishedAt`);
  return toIsoDate(record.publishedAt);
}

/** A post for a list, in one language, without its body. */
export function toPostSummary(record: PostSummaryRecord, locale: Locale): PostSummary {
  const translation = pickTranslation(record, locale);

  return {
    id: record.id,
    type: POST_TYPE_NAMES[record.type],
    publishedAt: getPublishedAt(record),
    cover: record.cover,
    image: readContentImage(record.image),
    imageAlt: translation.imageAlt,
    slug: translation.slug,
    title: translation.title,
    excerpt: translation.excerpt,
    author: translation.author,
    tags: translation.tags,
    slugs: {
      tr: pickTranslation(record, "tr").slug,
      en: pickTranslation(record, "en").slug,
    },
  };
}

/** A single post, in one language, with its body. */
export function toLocalizedPost(record: PostRecord, locale: Locale): LocalizedPost {
  return { ...toPostSummary(record, locale), body: pickTranslation(record, locale).body };
}
