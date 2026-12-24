import { z } from "zod";

import { localeSchema } from "../../shared/locale.js";
import { profileContentSchema } from "./profile.content.schema.js";

// GET /profile?locale=tr
export const profileQuerySchema = z.object({ locale: localeSchema });

// PUT /admin/profile. `version` is the one the form started from; 0 before the first save.
export const saveProfileBodySchema = z.object({
  version: z.number().int().min(0),
  content: profileContentSchema,
});

export type SaveProfileInput = z.output<typeof saveProfileBodySchema>;
