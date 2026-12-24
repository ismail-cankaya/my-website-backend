import { ConflictError } from "../../shared/errors/index.js";
import type { Locale } from "../../shared/locale.js";
import { emptyProfileContent, profileContentSchema } from "./profile.content.schema.js";
import { toLocalizedProfile } from "./profile.mapper.js";
import { findProfile, saveProfileVersion } from "./profile.repository.js";
import type { SaveProfileInput } from "./profile.schema.js";
import type { AdminProfile, LocalizedProfile } from "./profile.types.js";

/** The profile with both languages; an empty one before the first save. */
export async function getAdminProfile(): Promise<AdminProfile> {
  const row = await findProfile();
  if (!row) return { version: 0, content: emptyProfileContent(), updatedAt: null };

  return {
    version: row.version,
    // Read back through the schema: a broken row fails here, not on the site.
    content: profileContentSchema.parse(row.content),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getProfile(locale: Locale): Promise<LocalizedProfile> {
  const { content } = await getAdminProfile();
  return toLocalizedProfile(content, locale);
}

export async function saveProfile(input: SaveProfileInput): Promise<AdminProfile> {
  if (!(await saveProfileVersion(input))) {
    throw new ConflictError("EDIT_CONFLICT", "Someone else saved the profile; reload it");
  }
  return getAdminProfile();
}
