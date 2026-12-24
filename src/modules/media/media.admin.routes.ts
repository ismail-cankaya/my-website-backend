import express, { Router } from "express";

import { idParamsSchema } from "../../shared/id.js";
import { validate } from "../../shared/middleware/validate.js";
import { addMedia, deleteMediaItem, showMedia } from "./media.controller.js";
import { DOCUMENT_TYPE, IMAGE_TYPES, MAX_UPLOAD_SIZE, uploadQuerySchema } from "./media.schema.js";

// /api/v1/admin/media. The admin router has already checked the session, so
// only a signed-in admin can make the server read a 10 MB body.
export const mediaAdminRouter = Router();

mediaAdminRouter.get("/", showMedia);
mediaAdminRouter.post(
  "/",
  validate({ query: uploadQuerySchema }),
  express.raw({ type: [...IMAGE_TYPES, DOCUMENT_TYPE], limit: MAX_UPLOAD_SIZE }),
  addMedia,
);
mediaAdminRouter.delete("/:id", validate({ params: idParamsSchema }), deleteMediaItem);
