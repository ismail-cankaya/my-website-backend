import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import type { ProjectRows } from "./projects.draft.mapper.js";
import type { ProjectDraftContent } from "./projects.draft.schema.js";

// What every draft query loads: the last admin who saved it (id and name only,
// never the password hash) and the state of its published copy, if any.
export const projectDraftInclude = {
  updatedBy: { select: { id: true, name: true } },
  published: { select: { status: true, publishedAt: true } },
} satisfies Prisma.ProjectDraftInclude;

export type ProjectDraftRecord = Prisma.ProjectDraftGetPayload<{
  include: typeof projectDraftInclude;
}>;

type NewProjectDraft = { content: ProjectDraftContent; userId: string };
type ProjectDraftSave = NewProjectDraft & { id: string; version: number };

/** Every project, drafts included, in the site's order. */
export async function findProjectDrafts(): Promise<ProjectDraftRecord[]> {
  return prisma.projectDraft.findMany({
    include: projectDraftInclude,
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
}

export async function findProjectDraft(id: string): Promise<ProjectDraftRecord | null> {
  return prisma.projectDraft.findUnique({ where: { id }, include: projectDraftInclude });
}

/** A new draft goes to the end of the list. */
export async function createProjectDraft({
  content,
  userId,
}: NewProjectDraft): Promise<ProjectDraftRecord> {
  return prisma.$transaction(async (transaction) => {
    const { _max } = await transaction.projectDraft.aggregate({ _max: { sortOrder: true } });

    return transaction.projectDraft.create({
      data: { content, sortOrder: (_max.sortOrder ?? 0) + 1, updatedById: userId },
      include: projectDraftInclude,
    });
  });
}

/**
 * Saves the draft only if it is still at `version` (optimistic locking): the
 * check and the write are one query, so no other save can slip in between.
 * Returns false when nothing was written (stale version or no such draft).
 */
export async function saveProjectDraft({
  id,
  version,
  content,
  userId,
}: ProjectDraftSave): Promise<boolean> {
  const { count } = await prisma.projectDraft.updateMany({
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

type PublishInput = { id: string; version: number; rows: ProjectRows; sortOrder: number };
export type PublishOutcome = "published" | "edit-conflict" | "slug-taken";

// Thrown inside the transaction to undo it; never leaves this file.
class StaleVersion extends Error {}

/**
 * Writes the published copy from the draft, in one transaction: either every
 * row is written or none is, so the site never shows half a project.
 * - The draft must still be at `version`; otherwise nothing changes.
 * - The old translations and metrics are replaced; the first publish date is kept.
 * - A slug the database refuses (unique per language) becomes "slug-taken".
 */
export async function writePublishedProject(input: PublishInput): Promise<PublishOutcome> {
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
  { id, version, rows, sortOrder }: PublishInput,
): Promise<void> {
  const { count } = await transaction.projectDraft.updateMany({
    where: { id, version },
    data: { hasUnpublishedChanges: false },
  });
  if (count === 0) throw new StaleVersion();

  const existing = await transaction.project.findUnique({
    where: { id },
    select: { publishedAt: true },
  });
  await transaction.projectTranslation.deleteMany({ where: { projectId: id } });
  await transaction.projectMetric.deleteMany({ where: { projectId: id } });

  const columns = {
    ...rows.project,
    sortOrder,
    status: "PUBLISHED" as const,
    publishedAt: existing?.publishedAt ?? new Date(),
    translations: { createMany: { data: rows.translations } },
    metrics: { create: rows.metrics },
  };
  await transaction.project.upsert({
    where: { id },
    create: { ...columns, draft: { connect: { id } } },
    update: columns,
  });
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/** Takes the project off the site; its rows stay. False if it was not on the site. */
export async function unpublishProjectRow(id: string): Promise<boolean> {
  const { count } = await prisma.project.updateMany({
    where: { id, status: "PUBLISHED" },
    data: { status: "DRAFT" },
  });
  return count === 1;
}

/** Puts the published content back into the draft ("discard changes"). */
export async function restoreProjectDraft(input: NewProjectDraft & { id: string }): Promise<void> {
  await prisma.projectDraft.update({
    where: { id: input.id },
    data: {
      content: input.content,
      version: { increment: 1 },
      hasUnpublishedChanges: false,
      updatedById: input.userId,
    },
  });
}

/** Deletes the draft; its published copy, translations and metrics go with it (cascade). */
export async function deleteProjectDraft(id: string): Promise<boolean> {
  const { count } = await prisma.projectDraft.deleteMany({ where: { id } });
  return count === 1;
}

/** Gives every project its place in `ids`, on the draft and on the published copy at once. */
export async function reorderProjectDrafts(ids: string[]): Promise<void> {
  await prisma.$transaction(async (transaction) => {
    for (const [index, id] of ids.entries()) {
      const sortOrder = index + 1;
      await transaction.projectDraft.update({ where: { id }, data: { sortOrder } });
      await transaction.project.updateMany({ where: { id }, data: { sortOrder } });
    }
  });
}
