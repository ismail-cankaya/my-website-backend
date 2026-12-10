import { jwtVerify, SignJWT } from "jose";
import { z } from "zod";

import { env } from "../../config/env.js";

// A session lasts one working day; then the admin signs in again.
export const SESSION_TTL_SECONDS = 8 * 60 * 60;

// Who made the token and who it is for. A token made for something else is refused.
const ISSUER = "my-website-backend";
const AUDIENCE = "my-website-admin";

const secretKey = new TextEncoder().encode(env.JWT_SECRET);

// User ids are UUIDs; a token naming anything else is not one of ours.
const userIdSchema = z.uuid();

export type SessionClaims = {
  userId: string;
  tokenVersion: number;
};

/** A signed JWT: "this user, this password generation, until this time". */
export async function signSessionToken({ userId, tokenVersion }: SessionClaims): Promise<string> {
  return new SignJWT({ ver: tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey);
}

/**
 * The claims of a valid token, or null for anything else: expired, signed with
 * another secret, unsigned ("alg": "none"), made for someone else, or not a
 * token at all. Callers only need "valid or not", never why.
 */
export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });

    const userId = userIdSchema.safeParse(payload.sub);
    if (!userId.success || typeof payload.ver !== "number") return null;
    return { userId: userId.data, tokenVersion: payload.ver };
  } catch {
    return null;
  }
}
