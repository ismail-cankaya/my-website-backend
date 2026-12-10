import { Router } from "express";

import { publishBodySchema } from "../../shared/drafts.js";
import { idParamsSchema } from "../../shared/id.js";
import { validate } from "../../shared/middleware/validate.js";
import {
  addProject,
  discardChanges,
  publish,
  removeProject,
  reorder,
  showAdminProject,
  showAdminProjects,
  unpublish,
  updateProject,
} from "./projects.admin.controller.js";
import {
  createProjectBodySchema,
  reorderProjectsBodySchema,
  saveProjectBodySchema,
} from "./projects.admin.schema.js";

// /api/v1/admin/projects. The admin router has already checked the session.
export const projectsAdminRouter = Router();

projectsAdminRouter.get("/", showAdminProjects);
projectsAdminRouter.post("/", validate({ body: createProjectBodySchema }), addProject);
// Before "/:id": otherwise "order" would be read as an id (and refused as not a UUID).
projectsAdminRouter.put("/order", validate({ body: reorderProjectsBodySchema }), reorder);
projectsAdminRouter.get("/:id", validate({ params: idParamsSchema }), showAdminProject);
projectsAdminRouter.put(
  "/:id",
  validate({ params: idParamsSchema, body: saveProjectBodySchema }),
  updateProject,
);
projectsAdminRouter.delete("/:id", validate({ params: idParamsSchema }), removeProject);
projectsAdminRouter.post(
  "/:id/publish",
  validate({ params: idParamsSchema, body: publishBodySchema }),
  publish,
);
projectsAdminRouter.post("/:id/unpublish", validate({ params: idParamsSchema }), unpublish);
projectsAdminRouter.post("/:id/discard", validate({ params: idParamsSchema }), discardChanges);
