import { Router } from "express";

import { validate } from "../../shared/middleware/validate.js";
import { showProject, showProjects } from "./projects.controller.js";
import {
  listProjectsQuerySchema,
  projectParamsSchema,
  projectQuerySchema,
} from "./projects.schema.js";

// Public, read-only: only published projects ever leave these routes.
export const projectsRouter = Router();

projectsRouter.get("/", validate({ query: listProjectsQuerySchema }), showProjects);
projectsRouter.get(
  "/:slug",
  validate({ params: projectParamsSchema, query: projectQuerySchema }),
  showProject,
);
