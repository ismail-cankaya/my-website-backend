import type { RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";

import { TooManyRequestsError } from "../errors/index.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

type LimitOptions = { limit: number; message: string; skipSuccessfulRequests?: boolean };

/**
 * At most `limit` requests per IP address in 15 minutes. The counter lives in
 * memory: one server is enough for this site; it starts again when the server
 * restarts. The library sets the Retry-After header before calling the handler.
 */
function createRateLimit({ limit, message, skipSuccessfulRequests }: LimitOptions): RequestHandler {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit,
    skipSuccessfulRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    // The site forwards X-Forwarded-For also where no proxy is trusted
    // (TRUST_PROXY=0, locally). Express then ignores the header; no warning needed.
    validate: { xForwardedForHeader: false },
    handler: (_request, _response, next) => {
      next(new TooManyRequestsError(message));
    },
  });
}

/** 5 failed sign-ins (brute-force guard). Successful sign-ins are not counted. */
export function createLoginRateLimit(): RequestHandler {
  return createRateLimit({
    limit: 5,
    skipSuccessfulRequests: true,
    message: "Too many login attempts, try again later",
  });
}

/** 10 contact messages, so no one can fill the inbox. */
export function createContactRateLimit(): RequestHandler {
  return createRateLimit({ limit: 10, message: "Too many messages, try again later" });
}
