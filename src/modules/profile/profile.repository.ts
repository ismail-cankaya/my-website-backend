import { prisma } from "../../database/prisma.js";
import type { Profile } from "../../generated/prisma/client.js";
import type { ProfileContent } from "./profile.content.schema.js";

// The site belongs to one person: the table never holds more than this row.
const PROFILE_ID = 1;

export async function findProfile(): Promise<Profile | null> {
  return prisma.profile.findUnique({ where: { id: PROFILE_ID } });
}

type SaveInput = { version: number; content: ProfileContent };

/**
 * Saves the profile if `version` is still the stored one; false when someone
 * else saved in between. Version 0 means "no row yet": skipDuplicates makes a
 * second first save lose instead of failing.
 */
export async function saveProfileVersion({ version, content }: SaveInput): Promise<boolean> {
  if (version === 0) {
    const data = { id: PROFILE_ID, content };
    const { count } = await prisma.profile.createMany({ data, skipDuplicates: true });
    return count === 1;
  }

  const { count } = await prisma.profile.updateMany({
    where: { id: PROFILE_ID, version },
    data: { content, version: { increment: 1 } },
  });
  return count === 1;
}
