import { prisma } from "../../database/prisma.js";
import type { Prisma, PostType } from "../../generated/prisma/client.js";
import { LOCALES, type Locale } from "../../shared/locale.js";

// Lists leave the body out: it is the heaviest column and lists never show it.
const summaryInclude = { translations: { omit: { body: true } } } satisfies Prisma.PostInclude;
const postInclude = { translations: true } satisfies Prisma.PostInclude;

export type PostSummaryRecord = Prisma.PostGetPayload<{ include: typeof summaryInclude }>;
export type PostRecord = Prisma.PostGetPayload<{ include: typeof postInclude }>;

// "Published" in one place: marked PUBLISHED, has a date, and is written in every language.
const publishedWhere = {
  status: "PUBLISHED",
  publishedAt: { not: null },
  AND: LOCALES.map((locale) => ({ translations: { some: { locale } } })),
} satisfies Prisma.PostWhereInput;

// Newest first. Posts of the same day are ordered by id (UUID v7 grows with
// time), so a post never jumps between pages from one request to the next.
const newestFirst = [
  { publishedAt: "desc" },
  { id: "desc" },
] satisfies Prisma.PostOrderByWithRelationInput[];

type FindPostsInput = { type?: PostType; skip: number; take: number };

export async function findPublishedPosts({
  type,
  skip,
  take,
}: FindPostsInput): Promise<{ records: PostSummaryRecord[]; total: number }> {
  const where = { ...publishedWhere, type };

  // One transaction: the page and the total are read from the same moment.
  const [records, total] = await prisma.$transaction([
    prisma.post.findMany({ where, include: summaryInclude, orderBy: newestFirst, skip, take }),
    prisma.post.count({ where }),
  ]);

  return { records, total };
}

/** Finds a published post (blog or news) whose address in any language is `slug`. */
export async function findPublishedPostBySlug(slug: string): Promise<PostRecord | null> {
  return prisma.post.findFirst({
    where: { ...publishedWhere, translations: { some: { slug } } },
    include: postInclude,
    orderBy: { id: "asc" },
  });
}

/** A post's published rows, whatever its status (admin side). */
export async function findPostRecord(id: string): Promise<PostRecord | null> {
  return prisma.post.findUnique({ where: { id }, include: postInclude });
}

/**
 * The translations of *other* posts that use any of `slugs`, in any language.
 * Blog and news share one address space: /blog/x and /news/x are both found
 * by the same slug, so a news post cannot take a blog post's slug.
 */
export async function findPostSlugOwners(input: {
  slugs: string[];
  exceptId: string;
}): Promise<Array<{ slug: string; locale: Locale }>> {
  return prisma.postTranslation.findMany({
    where: { slug: { in: input.slugs }, postId: { not: input.exceptId } },
    select: { slug: true, locale: true },
  });
}
