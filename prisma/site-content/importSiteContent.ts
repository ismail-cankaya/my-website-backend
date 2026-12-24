import { readFile } from "node:fs/promises";

import { removeMedia, uploadMedia } from "../../src/modules/media/media.service.js";
import {
  createProject,
  listAdminProjects,
  publishProject,
} from "../../src/modules/projects/projects.admin.service.js";
import type { ProjectDraftContent } from "../../src/modules/projects/projects.draft.schema.js";
import { SITE_PROJECTS, type SiteProject } from "./projects.js";

type ImportSummary = { added: string[]; skipped: string[] };

async function uploadProjectImage(fileName: string): Promise<ProjectDraftContent["image"]> {
  const data = await readFile(new URL(`./images/${fileName}`, import.meta.url));
  const { id, width, height } = await uploadMedia({
    name: fileName,
    contentType: "image/webp",
    data,
  });
  if (width === null || height === null) throw new Error(`${fileName} is not a picture`);
  return { id, width, height };
}

async function addProject({ content, imageFile }: SiteProject, userId: string): Promise<void> {
  const image = imageFile ? await uploadProjectImage(imageFile) : null;

  try {
    const { id, version } = await createProject({ content: { ...content, image }, userId });
    await publishProject({ id, version });
  } catch (error) {
    // Still used when the draft was saved but not published; then it stays.
    if (image) await removeMedia(image.id).catch(() => undefined);
    throw error;
  }
}

/**
 * Adds the owner's real projects through the same services as the panel, so
 * they get the same checks and can be edited there afterwards. A project that
 * is already in the panel (same Turkish title) is never touched: running the
 * command again cannot undo an edit.
 */
export async function importSiteContent(userId: string): Promise<ImportSummary> {
  const existing = new Set((await listAdminProjects()).map((project) => project.titles.tr));
  const summary: ImportSummary = { added: [], skipped: [] };

  for (const project of SITE_PROJECTS) {
    const { title } = project.content.translations.tr;
    if (existing.has(title)) {
      summary.skipped.push(title);
      continue;
    }
    await addProject(project, userId);
    summary.added.push(title);
  }

  return summary;
}
