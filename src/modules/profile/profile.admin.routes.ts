import { Router } from "express";

import { validate } from "../../shared/middleware/validate.js";
import { showAdminProfile, updateProfile } from "./profile.controller.js";
import { saveProfileBodySchema } from "./profile.schema.js";

// /api/v1/admin/profile. The admin router has already checked the session.
export const profileAdminRouter = Router();

profileAdminRouter.get("/", showAdminProfile);
profileAdminRouter.put("/", validate({ body: saveProfileBodySchema }), updateProfile);
