import type { Request, Response } from "express";

import { getAuthenticatedUser } from "../auth/requireAuth.js";
import { publishBodySchema } from "../../shared/drafts.js";
import { idParamsSchema } from "../../shared/id.js";
import { getValidated } from "../../shared/middleware/validate.js";
import {
  createProjectBodySchema,
  reorderProjectsBodySchema,
  saveProjectBodySchema,
} from "./projects.admin.schema.js";
import {
  createProject,
  deleteProject,
  discardProjectChanges,
  getAdminProject,
  listAdminProjects,
  publishProject,
  reorderProjects,
  saveProject,
  unpublishProject,
} from "./projects.admin.service.js";

export async function showAdminProjects(_request: Request, response: Response): Promise<void> {
  response.json({ data: await listAdminProjects() });
}

export async function showAdminProject(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  response.json({ data: await getAdminProject(id) });
}

export async function addProject(_request: Request, response: Response): Promise<void> {
  const { content } = getValidated(response, "body", createProjectBodySchema);
  const user = getAuthenticatedUser(response);

  const project = await createProject({ content, userId: user.id });
  response.status(201).json({ data: project });
}

export async function updateProject(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  const { version, content } = getValidated(response, "body", saveProjectBodySchema);
  const user = getAuthenticatedUser(response);

  const project = await saveProject({ id, version, content, userId: user.id });
  response.json({ data: project });
}

export async function publish(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  const { version } = getValidated(response, "body", publishBodySchema);
  response.json({ data: await publishProject({ id, version }) });
}

export async function unpublish(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  response.json({ data: await unpublishProject(id) });
}

export async function discardChanges(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  const user = getAuthenticatedUser(response);
  response.json({ data: await discardProjectChanges({ id, userId: user.id }) });
}

export async function removeProject(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  await deleteProject(id);
  response.status(204).end();
}

export async function reorder(_request: Request, response: Response): Promise<void> {
  const { ids } = getValidated(response, "body", reorderProjectsBodySchema);
  await reorderProjects(ids);
  response.status(204).end();
}
