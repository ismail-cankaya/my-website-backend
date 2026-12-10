import { NotFoundError } from "../../shared/errors/index.js";
import type { Locale } from "../../shared/locale.js";
import { toLocalizedProject } from "./projects.mapper.js";
import { findPublishedProjectBySlug, findPublishedProjects } from "./projects.repository.js";
import type { LocalizedProject } from "./projects.types.js";

type ListProjectsInput = { locale: Locale; featured?: boolean };
type GetProjectInput = { locale: Locale; slug: string };

export async function listProjects({
  locale,
  featured,
}: ListProjectsInput): Promise<LocalizedProject[]> {
  const records = await findPublishedProjects({ featured });
  return records.map((record) => toLocalizedProject(record, locale));
}

/**
 * The slug may come from any language (/en/projects/gorev-takibi): the project
 * is returned in `locale`, and its `slugs` tell the frontend the right address.
 */
export async function getProject({ locale, slug }: GetProjectInput): Promise<LocalizedProject> {
  const record = await findPublishedProjectBySlug(slug);
  if (!record) throw new NotFoundError("Project not found");
  return toLocalizedProject(record, locale);
}
