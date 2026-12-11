import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import type { DraftStatus } from "../../shared/drafts.js";
import type { PostRows } from "./posts.draft.mapper.js";
import type { PostDraftContent } from "./posts.draft.schema.js";
import type { PostTypeName } from "./posts.types.js";

// What every draft query loads: the last admin who saved it (id and name only,
// never the password hash) and the state of its published copy, if any.
export const postDraftInclude = {
  updatedBy: { select: { id: true, name: true } },
  published: { select: { status: true, publishedAt: true } },
} satisfies Prisma.PostDraftInclude;

export type PostDraftRecord = Prisma.PostDraftGetPayload<{ include: typeof postDraftInclude }>;

type NewPostDraft = { content: PostDraftContent; userId: string };
type PostDraftSave = NewPostDraft & { id: string; version: number };
type FindPostDraftsInput = {
  type?: PostTypeName;
  status?: DraftStatus;
  skip: number;
  take: number;
};

// The admin list's status filter, as a condition on the published copy.
const STATUS_WHERE = {
  draft: { is: null },
  published: { is: { status: "PUBLISHED" } },
  unpublished: { is: { status: "DRAFT" } },
} satisfies Record<DraftStatus, Prisma.PostDraftWhereInput["published"]>;

/** One page of drafts, last changed first, and how many match in all. */
export async function findPostDrafts({
  type,
  status,
  skip,
  take,
}: FindPostDraftsInput): Promise<{ records: PostDraftRecord[]; total: number }> {
  const where: Prisma.PostDraftWhereInput = {
    // The type lives inside the draft's JSON: filter on that field.
    content: type ? { path: ["type"], equals: type } : undefined,
    published: status ? STATUS_WHERE[status] : undefined,
  };

  // One transaction: the page and the total are read from the same moment.
  const [records, total] = await prisma.$transaction([
    prisma.postDraft.findMany({
      where,
      include: postDraftInclude,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      skip,
      take,
    }),
    prisma.postDraft.count({ where }),
  ]);

  return { records, total };
}

export async function findPostDraft(id: string): Promise<PostDraftRecord | null> {
  return prisma.postDraft.findUnique({ where: { id }, include: postDraftInclude });
}

export async function createPostDraft({ content, userId }: NewPostDraft): Promise<PostDraftRecord> {
  return prisma.postDraft.create({
    data: { content, updatedById: userId },
    include: postDraftInclude,
  });
}

/**
 * Saves the draft only if it is still at `version` (optimistic locking, as in
 * projectDrafts.repository.ts). False when nothing was written.
 */
export async function savePostDraft({
  id,
  version,
  content,
  userId,
}: PostDraftSave): Promise<boolean> {
  const { count } = await prisma.postDraft.updateMany({
    where: { id, version },
    data: {
      content,
      version: { increment: 1 },
      hasUnpublishedChanges: true,
      updatedById: userId,
    },
  });
  return count === 1;
}

type PublishInput = { id: string; version: number; rows: PostRows };
export type PublishOutcome = "published" | "edit-conflict" | "slug-taken";

// Thrown inside the transaction to undo it; never leaves this file.
class StaleVersion extends Error {}

/**
 * Writes the published copy from the draft in one transaction (all rows or
 * none). The draft must still be at `version`; the first publish date is kept;
 * a slug the database refuses becomes "slug-taken".
 */
export async function writePublishedPost(input: PublishInput): Promise<PublishOutcome> {
  try {
    await prisma.$transaction((transaction) => writeRows(transaction, input));
    return "published";
  } catch (error) {
    if (error instanceof StaleVersion) return "edit-conflict";
    if (isUniqueViolation(error)) return "slug-taken";
    throw error;
  }
}

async function writeRows(
  transaction: Prisma.TransactionClient,
  { id, version, rows }: PublishInput,
): Promise<void> {
  const { count } = await transaction.postDraft.updateMany({
    where: { id, version },
    data: { hasUnpublishedChanges: false },
  });
  if (count === 0) throw new StaleVersion();

  const existing = await transaction.post.findUnique({
    where: { id },
    select: { publishedAt: true },
  });
  await transaction.postTranslation.deleteMany({ where: { postId: id } });

  const columns = {
    ...rows.post,
    status: "PUBLISHED" as const,
    publishedAt: existing?.publishedAt ?? new Date(),
    translations: { createMany: { data: rows.translations } },
  };
  await transaction.post.upsert({
    where: { id },
    create: { ...columns, draft: { connect: { id } } },
    update: columns,
  });
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/** Takes the post off the site; its rows stay. False if it was not on the site. */
export async function unpublishPostRow(id: string): Promise<boolean> {
  const { count } = await prisma.post.updateMany({
    where: { id, status: "PUBLISHED" },
    data: { status: "DRAFT" },
  });
  return count === 1;
}

/** Puts the published content back into the draft ("discard changes"). */
export async function restorePostDraft(input: NewPostDraft & { id: string }): Promise<void> {
  await prisma.postDraft.update({
    where: { id: input.id },
    data: {
      content: input.content,
      version: { increment: 1 },
      hasUnpublishedChanges: false,
      updatedById: input.userId,
    },
  });
}

/** Deletes the draft; its published copy and translations go with it (cascade). */
export async function deletePostDraft(id: string): Promise<boolean> {
  const { count } = await prisma.postDraft.deleteMany({ where: { id } });
  return count === 1;
}
