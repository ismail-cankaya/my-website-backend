import type { Prisma } from "../../generated/prisma/client.js";

// What every draft query loads: the last admin who saved it (id and name only,
// never the password hash) and the state of its published copy, if any.
export const postDraftInclude = {
  updatedBy: { select: { id: true, name: true } },
  published: { select: { status: true, publishedAt: true } },
} satisfies Prisma.PostDraftInclude;

export type PostDraftRecord = Prisma.PostDraftGetPayload<{ include: typeof postDraftInclude }>;
