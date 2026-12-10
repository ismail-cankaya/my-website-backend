import { ConflictError, NotFoundError } from "../../shared/errors/index.js";
import {
  createProjectDraft,
  findProjectDraft,
  findProjectDrafts,
  saveProjectDraft,
} from "./projectDrafts.repository.js";
import type { AdminProject, AdminProjectSummary } from "./projects.admin.types.js";
import { toAdminProject, toAdminProjectSummary } from "./projects.draft.mapper.js";
import type { ProjectDraftContent } from "./projects.draft.schema.js";

type CreateProjectInput = { content: ProjectDraftContent; userId: string };
type SaveProjectInput = CreateProjectInput & { id: string; version: number };

export async function listAdminProjects(): Promise<AdminProjectSummary[]> {
  const records = await findProjectDrafts();
  return records.map(toAdminProjectSummary);
}

export async function getAdminProject(id: string): Promise<AdminProject> {
  const record = await findProjectDraft(id);
  if (!record) throw new NotFoundError("Project not found");
  return toAdminProject(record);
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
    throw new ConflictError("EDIT_CONFLICT", "Someone else saved this project; reload it");
  }

  return getAdminProject(input.id);
}
