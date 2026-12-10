import type { Prisma } from "../../generated/prisma/client.js";

// What every draft query loads: the last admin who saved it (id and name only,
// never the password hash) and the state of its published copy, if any.
export const projectDraftInclude = {
  updatedBy: { select: { id: true, name: true } },
  published: { select: { status: true, publishedAt: true } },
} satisfies Prisma.ProjectDraftInclude;

export type ProjectDraftRecord = Prisma.ProjectDraftGetPayload<{
  include: typeof projectDraftInclude;
}>;
