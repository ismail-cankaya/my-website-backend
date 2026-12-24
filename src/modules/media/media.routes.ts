import { Router } from "express";

import { validate } from "../../shared/middleware/validate.js";
import { sendMediaFile } from "./media.controller.js";
import { mediaFileParamsSchema } from "./media.schema.js";

// /api/v1/media: the uploaded files themselves, open to every visitor.
export const mediaRouter = Router();

mediaRouter.get("/:file", validate({ params: mediaFileParamsSchema }), sendMediaFile);
