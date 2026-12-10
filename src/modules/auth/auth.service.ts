import { UnauthorizedError } from "../../shared/errors/index.js";
import type { PublicUser } from "../users/users.types.js";
import { findSession, verifyCredentials } from "../users/users.service.js";
import { signSessionToken, verifySessionToken } from "./token.js";

type LoginInput = { email: string; password: string };

function notSignedIn(): UnauthorizedError {
  return new UnauthorizedError("UNAUTHENTICATED", "Not signed in");
}

/** Checks the password and returns a signed session token for the cookie. */
export async function login({ email, password }: LoginInput): Promise<{
  user: PublicUser;
  token: string;
}> {
  const session = await verifyCredentials(email, password);

  // One answer for "no such email" and "wrong password": it reveals nothing.
  if (!session) throw new UnauthorizedError("INVALID_CREDENTIALS", "Invalid email or password");

  const token = await signSessionToken({
    userId: session.user.id,
    tokenVersion: session.tokenVersion,
  });
  return { user: session.user, token };
}

/**
 * The user a session cookie belongs to. A valid signature is not enough: the
 * account must still exist and the token must carry the current password's
 * version (a password change ends every older session).
 */
export async function getSessionUser(token: string | undefined): Promise<PublicUser> {
  if (!token) throw notSignedIn();

  const claims = await verifySessionToken(token);
  if (!claims) throw notSignedIn();

  const session = await findSession(claims.userId);
  if (!session || session.tokenVersion !== claims.tokenVersion) throw notSignedIn();

  return session.user;
}
