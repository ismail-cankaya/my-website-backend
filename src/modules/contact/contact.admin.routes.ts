import { Router } from "express";

import { idParamsSchema } from "../../shared/id.js";
import { validate } from "../../shared/middleware/validate.js";
import { deleteMessageItem, showMessages, updateMessageState } from "./contact.controller.js";
import { listMessagesQuerySchema, markMessageBodySchema } from "./contact.schema.js";

// /api/v1/admin/messages: the inbox. The admin router has already checked the session.
export const messagesAdminRouter = Router();

messagesAdminRouter.get("/", validate({ query: listMessagesQuerySchema }), showMessages);
messagesAdminRouter.put(
  "/:id",
  validate({ params: idParamsSchema, body: markMessageBodySchema }),
  updateMessageState,
);
messagesAdminRouter.delete("/:id", validate({ params: idParamsSchema }), deleteMessageItem);
