import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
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
