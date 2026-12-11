import type { CookieOptions, Request, Response } from "express";

import { env } from "../../config/env.js";
import { SESSION_TTL_SECONDS } from "./token.js";

export const SESSION_COOKIE = "session";

/**
 * httpOnly: page scripts cannot read it (a script slipped into a page cannot steal it).
 * sameSite strict: the browser does not send it with requests started by other sites.
 * path /: the site and the API share one address (Phase 6), and the /admin
 *   pages must see the cookie too (to check sign-in and forward it to the API).
 * secure: HTTPS only; off locally, where there is no HTTPS.
 */
export function getSessionCookieOptions(isProduction: boolean): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS * 1000,
    secure: isProduction,
  };
}

const isProduction = env.NODE_ENV === "production";

export function setSessionCookie(response: Response, token: string): void {
  response.cookie(SESSION_COOKIE, token, getSessionCookieOptions(isProduction));
}

// A cookie is only removed when the same path and flags are given again.
export function clearSessionCookie(response: Response): void {
  const { httpOnly, sameSite, path, secure } = getSessionCookieOptions(isProduction);
  response.clearCookie(SESSION_COOKIE, { httpOnly, sameSite, path, secure });
}

export function readSessionToken(request: Request): string | undefined {
  const value: unknown = request.cookies?.[SESSION_COOKIE];
  return typeof value === "string" ? value : undefined;
}
