import type { RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";

import { TooManyRequestsError } from "../errors/index.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

/**
 * At most 5 failed sign-ins per IP address in 15 minutes (brute-force guard).
 * Successful sign-ins are not counted. The counter lives in memory: one
 * server is enough for this site; it starts again when the server restarts.
 * The library sets the Retry-After header before calling the handler.
 */
export function createLoginRateLimit(): RequestHandler {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_request, _response, next) => {
      next(new TooManyRequestsError("Too many login attempts, try again later"));
    },
  });
}
