import type { NextFunction, Request, Response } from "express";

import { getSessionUser } from "../../modules/auth/auth.service.js";
import { readSessionToken } from "../../modules/auth/sessionCookie.js";
import type { PublicUser } from "../../modules/users/users.types.js";
import { UnauthorizedError } from "../errors/index.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- Express types are extended this way
  namespace Express {
    interface Locals {
      // The signed-in admin, set by requireAuth.
      user?: PublicUser;
    }
  }
}

/**
 * Lets a request through only with a valid session cookie; otherwise
 * 401 UNAUTHENTICATED. The admin is kept in res.locals.user for the controller.
 */
export async function requireAuth(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  response.locals.user = await getSessionUser(readSessionToken(request));
  next();
}

/** The admin requireAuth let through. Without requireAuth on the route, a 401. */
export function getAuthenticatedUser(response: Response): PublicUser {
  const user = response.locals.user;
  if (!user) throw new UnauthorizedError("UNAUTHENTICATED", "Not signed in");
  return user;
}
