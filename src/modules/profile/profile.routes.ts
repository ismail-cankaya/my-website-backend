import { Router } from "express";

import { validate } from "../../shared/middleware/validate.js";
import { showProfile } from "./profile.controller.js";
import { profileQuerySchema } from "./profile.schema.js";

// Public, read-only: /api/v1/profile
export const profileRouter = Router();

profileRouter.get("/", validate({ query: profileQuerySchema }), showProfile);
