import type { Request, Response } from "express";

import { getAuthenticatedUser } from "../auth/requireAuth.js";
import { idParamsSchema } from "../../shared/id.js";
import { getValidated } from "../../shared/middleware/validate.js";
import { createProjectBodySchema, saveProjectBodySchema } from "./projects.admin.schema.js";
import {
  createProject,
  getAdminProject,
  listAdminProjects,
  saveProject,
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
