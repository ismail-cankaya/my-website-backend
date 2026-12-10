import type { Request, Response } from "express";

import { getValidated } from "../../shared/middleware/validate.js";
import {
  listProjectsQuerySchema,
  projectParamsSchema,
  projectQuerySchema,
} from "./projects.schema.js";
import { getProject, listProjects } from "./projects.service.js";

export async function showProjects(_request: Request, response: Response): Promise<void> {
  const query = getValidated(response, "query", listProjectsQuerySchema);
  const projects = await listProjects(query);
  response.json({ data: projects });
}

export async function showProject(_request: Request, response: Response): Promise<void> {
  const { slug } = getValidated(response, "params", projectParamsSchema);
  const { locale } = getValidated(response, "query", projectQuerySchema);
  const project = await getProject({ locale, slug });
  response.json({ data: project });
}
