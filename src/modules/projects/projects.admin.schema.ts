import { z } from "zod";

import { projectDraftContentSchema } from "./projects.draft.schema.js";

// POST /admin/projects: a new draft, possibly half written.
export const createProjectBodySchema = z.object({
  content: projectDraftContentSchema,
});

// PUT /admin/projects/:id: the whole form, and the version the admin started from.
export const saveProjectBodySchema = z.object({
  version: z.number().int().min(1),
  content: projectDraftContentSchema,
});

// PUT /admin/projects/order: every project id, in the new order.
export const reorderProjectsBodySchema = z.object({
  ids: z.array(z.uuid()).min(1),
});
