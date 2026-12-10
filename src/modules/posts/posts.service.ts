import { NotFoundError } from "../../shared/errors/index.js";
import type { Locale } from "../../shared/locale.js";
import { toLocalizedPost, toPostSummary, toPostType } from "./posts.mapper.js";
import { findPublishedPostBySlug, findPublishedPosts } from "./posts.repository.js";
import type { LocalizedPost, PageMeta, PostSummary, PostTypeName } from "./posts.types.js";

type ListPostsInput = {
  locale: Locale;
  type?: PostTypeName;
  page: number;
  pageSize: number;
};

type GetPostInput = { locale: Locale; slug: string };

/** One page of published posts, newest first. A page past the end is empty, not an error. */
export async function listPosts({
  locale,
  type,
  page,
  pageSize,
}: ListPostsInput): Promise<{ posts: PostSummary[]; meta: PageMeta }> {
  const { records, total } = await findPublishedPosts({
    type: type ? toPostType(type) : undefined,
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return {
    posts: records.map((record) => toPostSummary(record, locale)),
    meta: { page, pageSize, total },
  };
}

/**
 * The slug may come from any language and either type: the answer carries the
 * post's `type` and `slugs`, so the frontend can send a visitor to the right page.
 */
export async function getPost({ locale, slug }: GetPostInput): Promise<LocalizedPost> {
  const record = await findPublishedPostBySlug(slug);
  if (!record) throw new NotFoundError("Post not found");
  return toLocalizedPost(record, locale);
}
