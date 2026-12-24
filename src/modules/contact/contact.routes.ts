import { Router } from "express";

import { createContactRateLimit } from "../../shared/middleware/rateLimit.js";
import { validate } from "../../shared/middleware/validate.js";
import { addMessage } from "./contact.controller.js";
import { contactBodySchema } from "./contact.schema.js";

/**
 * /api/v1/contact. A function, like the auth router: every app gets its own
 * rate-limit counter.
 */
export function createContactRouter(): Router {
  const contactRouter = Router();
  contactRouter.post(
    "/",
    createContactRateLimit(),
    validate({ body: contactBodySchema }),
    addMessage,
  );
  return contactRouter;
}
