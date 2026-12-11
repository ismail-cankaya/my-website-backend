import { z } from "zod";

// /admin/projects/:id — ids are UUIDs; anything else is a bad request (400),
// never a database error.
export const idParamsSchema = z.object({
  id: z.uuid(),
});
