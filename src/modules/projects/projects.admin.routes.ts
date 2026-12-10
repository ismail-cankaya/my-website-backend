import { Router } from "express";

import { idParamsSchema } from "../../shared/id.js";
import { validate } from "../../shared/middleware/validate.js";
import {
  addProject,
  showAdminProject,
  showAdminProjects,
  updateProject,
} from "./projects.admin.controller.js";
import { createProjectBodySchema, saveProjectBodySchema } from "./projects.admin.schema.js";

// /api/v1/admin/projects. The admin router has already checked the session.
export const projectsAdminRouter = Router();

projectsAdminRouter.get("/", showAdminProjects);
projectsAdminRouter.post("/", validate({ body: createProjectBodySchema }), addProject);
projectsAdminRouter.get("/:id", validate({ params: idParamsSchema }), showAdminProject);
projectsAdminRouter.put(
  "/:id",
  validate({ params: idParamsSchema, body: saveProjectBodySchema }),
  updateProject,
);
