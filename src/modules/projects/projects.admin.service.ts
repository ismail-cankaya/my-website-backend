import {
  ConflictError,
  NotFoundError,
  ValidationError,
  type ErrorDetail,
} from "../../shared/errors/index.js";
import { LOCALES } from "../../shared/locale.js";
import { toErrorDetails } from "../../shared/middleware/validate.js";
import {
  createProjectDraft,
  deleteProjectDraft,
  findProjectDraft,
  findProjectDrafts,
  reorderProjectDrafts,
  restoreProjectDraft,
  saveProjectDraft,
  unpublishProjectRow,
  writePublishedProject,
  type ProjectDraftRecord,
} from "./projectDrafts.repository.js";
import type { AdminProject, AdminProjectSummary } from "./projects.admin.types.js";
import {
  readProjectDraftContent,
  toAdminProject,
  toAdminProjectSummary,
  toProjectDraftContent,
  toProjectRows,
} from "./projects.draft.mapper.js";
import {
  projectPublishSchema,
  type ProjectDraftContent,
  type PublishableProject,
} from "./projects.draft.schema.js";
import { findProjectRecord, findSlugOwners } from "./projects.repository.js";

type CreateProjectInput = { content: ProjectDraftContent; userId: string };
type SaveProjectInput = CreateProjectInput & { id: string; version: number };
type PublishProjectInput = { id: string; version: number };

const editConflict = () =>
  new ConflictError("EDIT_CONFLICT", "Someone else saved this project; reload it");

async function findDraftOrThrow(id: string): Promise<ProjectDraftRecord> {
  const record = await findProjectDraft(id);
  if (!record) throw new NotFoundError("Project not found");
  return record;
}

export async function listAdminProjects(): Promise<AdminProjectSummary[]> {
  const records = await findProjectDrafts();
  return records.map(toAdminProjectSummary);
}

export async function getAdminProject(id: string): Promise<AdminProject> {
  return toAdminProject(await findDraftOrThrow(id));
}

export async function createProject(input: CreateProjectInput): Promise<AdminProject> {
  return toAdminProject(await createProjectDraft(input));
}

/**
 * Saves the draft; the site does not change. If nothing was saved, either the
 * project is gone (404) or someone saved it first (409): the admin reloads it
 * instead of silently overwriting the other admin's work.
 */
export async function saveProject(input: SaveProjectInput): Promise<AdminProject> {
  const isSaved = await saveProjectDraft(input);

  if (!isSaved) {
    if (!(await findProjectDraft(input.id))) throw new NotFoundError("Project not found");
    throw editConflict();
  }

  return getAdminProject(input.id);
}

// The strict check: a draft is published only when everything is filled in.
function parsePublishable(content: ProjectDraftContent): PublishableProject {
  const result = projectPublishSchema.safeParse(content);
  if (!result.success) {
    throw new ValidationError(
      "The project is not ready to publish",
      toErrorDetails(result.error.issues),
    );
  }
  return result.data;
}

/**
 * A slug may be used by one project only, in any language. For every clash,
 * the detail points at the field in *this* project and names the language the
 * other project uses it in.
 */
async function assertSlugsAreFree(id: string, project: PublishableProject): Promise<void> {
  const slugs = LOCALES.map((locale) => project.translations[locale].slug);
  const owners = await findSlugOwners({ slugs, exceptId: id });

  const details: ErrorDetail[] = [];
  for (const locale of LOCALES) {
    for (const owner of owners) {
      if (owner.slug !== project.translations[locale].slug) continue;
      details.push({
        path: `translations.${locale}.slug`,
        message: `Used by another project (${owner.locale})`,
      });
    }
  }

  if (details.length > 0) throw new ConflictError("SLUG_TAKEN", "The address is taken", details);
}

/**
 * Publishing: the version the admin is looking at → the strict check → free
 * slugs → the published rows are written from the draft in one transaction.
 */
export async function publishProject({ id, version }: PublishProjectInput): Promise<AdminProject> {
  const draft = await findDraftOrThrow(id);
  if (draft.version !== version) throw editConflict();

  const project = parsePublishable(readProjectDraftContent(draft.content));
  await assertSlugsAreFree(id, project);

  const outcome = await writePublishedProject({
    id,
    version,
    rows: toProjectRows(project),
    sortOrder: draft.sortOrder,
  });
  if (outcome === "edit-conflict") throw editConflict();
  if (outcome === "slug-taken") throw new ConflictError("SLUG_TAKEN", "The address is taken");

  return getAdminProject(id);
}

/** Takes the project off the site. Its rows and first publish date stay. */
export async function unpublishProject(id: string): Promise<AdminProject> {
  await findDraftOrThrow(id);
  if (!(await unpublishProjectRow(id))) {
    throw new ConflictError("NOT_PUBLISHED", "The project is not on the site");
  }
  return getAdminProject(id);
}

/** The draft goes back to what is on the site (or was, if it was taken down). */
export async function discardProjectChanges(input: {
  id: string;
  userId: string;
}): Promise<AdminProject> {
  await findDraftOrThrow(input.id);

  const published = await findProjectRecord(input.id);
  if (!published) {
    throw new ConflictError("NEVER_PUBLISHED", "The project has never been published");
  }

  await restoreProjectDraft({ ...input, content: toProjectDraftContent(published) });
  return getAdminProject(input.id);
}

export async function deleteProject(id: string): Promise<void> {
  if (!(await deleteProjectDraft(id))) throw new NotFoundError("Project not found");
}

/** The new order must list every project exactly once; anything else changes nothing. */
export async function reorderProjects(ids: string[]): Promise<void> {
  const known = new Set((await findProjectDrafts()).map((record) => record.id));
  const sent = new Set(ids);
  const isEveryProjectOnce =
    sent.size === ids.length && sent.size === known.size && ids.every((id) => known.has(id));

  if (!isEveryProjectOnce) {
    throw new ValidationError("Send every project exactly once", [
      { path: "ids", message: "Every project, exactly once" },
    ]);
  }

  await reorderProjectDrafts(ids);
}
