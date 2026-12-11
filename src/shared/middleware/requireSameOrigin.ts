import type { RequestHandler } from "express";

import { ForbiddenError } from "../errors/index.js";

// Reading is harmless: only requests that change something are checked.
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * CSRF guard (Phase 6): a browser writes the address of the page that started
 * a request into the Origin header, and pages cannot fake it. A write request
 * is accepted only when it started on the site itself (allowedOrigin, e.g.
 * "http://localhost:3000"). A missing header is refused too: browsers always
 * send it with POST, PUT, PATCH and DELETE.
 */
export function createRequireSameOrigin(allowedOrigin: string): RequestHandler {
  return (request, _response, next) => {
    if (SAFE_METHODS.has(request.method)) {
      next();
      return;
    }

    if (request.get("origin") !== allowedOrigin) {
      next(new ForbiddenError("FORBIDDEN_ORIGIN", "Requests must come from the site"));
      return;
    }

    next();
  };
}
