import { prisma } from "../../database/prisma.js";
import type { Media, Prisma } from "../../generated/prisma/client.js";

export type MediaRecord = Media;

export async function createMedia(data: Prisma.MediaCreateInput): Promise<MediaRecord> {
  return prisma.media.create({ data });
}

export async function findMedia(id: string): Promise<MediaRecord | null> {
  return prisma.media.findUnique({ where: { id } });
}

export async function findAllMedia(): Promise<MediaRecord[]> {
  return prisma.media.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
}

export async function deleteMedia(id: string): Promise<void> {
  await prisma.media.deleteMany({ where: { id } });
}

/**
 * True when any draft or published content mentions the file. Content keeps
 * file ids inside JSON (a post body can hold several), so the id is looked for
 * in the JSON's text; a UUID never appears there by chance.
 */
export async function isMediaInUse(id: string): Promise<boolean> {
  const pattern = `%${id}%`;
  const [row] = await prisma.$queryRaw<[{ used: boolean }]>`
    SELECT EXISTS (SELECT 1 FROM "ProjectDraft" WHERE content::text LIKE ${pattern})
        OR EXISTS (SELECT 1 FROM "PostDraft" WHERE content::text LIKE ${pattern})
        OR EXISTS (SELECT 1 FROM "Project" WHERE image::text LIKE ${pattern})
        OR EXISTS (SELECT 1 FROM "Post" WHERE image::text LIKE ${pattern})
        OR EXISTS (SELECT 1 FROM "Profile" WHERE content::text LIKE ${pattern})
        OR EXISTS (SELECT 1 FROM "PostTranslation" WHERE body::text LIKE ${pattern})
        AS used`;
  return row.used;
}
