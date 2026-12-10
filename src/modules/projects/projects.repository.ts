import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { LOCALES } from "../../shared/locale.js";

// What every project query loads: both translations and the metrics in order.
export const projectInclude = {
  translations: true,
  metrics: { orderBy: { position: "asc" }, include: { translations: true } },
} satisfies Prisma.ProjectInclude;

export type ProjectRecord = Prisma.ProjectGetPayload<{ include: typeof projectInclude }>;

// "Published" in one place: marked PUBLISHED, has a date, and is written in
// every language (a half-translated project would break the language switch).
const publishedWhere = {
  status: "PUBLISHED",
  publishedAt: { not: null },
  AND: LOCALES.map((locale) => ({ translations: { some: { locale } } })),
} satisfies Prisma.ProjectWhereInput;

export async function findPublishedProjects(filter: {
  featured?: boolean;
}): Promise<ProjectRecord[]> {
  return prisma.project.findMany({
    where: { ...publishedWhere, isFeatured: filter.featured },
    include: projectInclude,
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
}

/** Finds a published project whose address in any language is `slug`. */
export async function findPublishedProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  return prisma.project.findFirst({
    where: { ...publishedWhere, translations: { some: { slug } } },
    include: projectInclude,
    orderBy: { id: "asc" },
  });
}
