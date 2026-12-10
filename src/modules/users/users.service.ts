import { randomUUID } from "node:crypto";

import { z } from "zod";

import type { User } from "../../generated/prisma/client.js";
import { AppError, NotFoundError, ValidationError } from "../../shared/errors/index.js";
import { hashPassword, verifyPassword } from "./password.js";
import { createUser, findUserByEmail, findUserById, updatePassword } from "./users.repository.js";
import type { NewAdmin, PublicUser, UserSession } from "./users.types.js";

export const MIN_PASSWORD_LENGTH = 12;
// The same upper limit as sign-in: a longer password could never be used to sign in.
export const MAX_PASSWORD_LENGTH = 1024;

const emailSchema = z.email();

/** " Admin@Example.COM " and "admin@example.com" are the same account. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toPublicUser(user: User): PublicUser {
  return { id: user.id, email: user.email, name: user.name };
}

function toSession(user: User): UserSession {
  return { user: toPublicUser(user), tokenVersion: user.tokenVersion };
}

function assertValidEmail(email: string): void {
  if (!emailSchema.safeParse(email).success) {
    throw new ValidationError("Invalid email", [{ path: "email", message: "Not an email" }]);
  }
}

function assertPasswordLength(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new ValidationError(`The password needs at least ${MIN_PASSWORD_LENGTH} characters`, [
      { path: "password", message: `At least ${MIN_PASSWORD_LENGTH} characters` },
    ]);
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    throw new ValidationError(`The password can have at most ${MAX_PASSWORD_LENGTH} characters`, [
      { path: "password", message: `At most ${MAX_PASSWORD_LENGTH} characters` },
    ]);
  }
}

export async function createAdmin({ email, name, password }: NewAdmin): Promise<PublicUser> {
  const normalizedEmail = normalizeEmail(email);
  assertValidEmail(normalizedEmail);
  assertPasswordLength(password);

  // The unique index on email is the final guard; this check gives a clear message.
  if (await findUserByEmail(normalizedEmail)) {
    throw new AppError({
      code: "EMAIL_TAKEN",
      message: "An account with this email already exists",
      status: 409,
    });
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({ email: normalizedEmail, name: name.trim(), passwordHash });
  return toPublicUser(user);
}

export async function changePassword(input: { email: string; password: string }): Promise<void> {
  assertPasswordLength(input.password);

  const user = await findUserByEmail(normalizeEmail(input.email));
  if (!user) throw new NotFoundError("User not found");

  await updatePassword(user.id, await hashPassword(input.password));
}

// Hashed once, the first time it is needed, then reused.
let dummyHash: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(randomUUID());
  return dummyHash;
}

/**
 * The sign-in check. An unknown email still costs one password check (against
 * a dummy hash), so the answer takes about as long as for a wrong password:
 * response times do not reveal which emails have an account.
 */
export async function verifyCredentials(
  email: string,
  password: string,
): Promise<UserSession | null> {
  const user = await findUserByEmail(normalizeEmail(email));

  if (!user) {
    await verifyPassword(await getDummyHash(), password);
    return null;
  }

  const isRightPassword = await verifyPassword(user.passwordHash, password);
  return isRightPassword ? toSession(user) : null;
}

/** The user behind a session, or null if the account no longer exists. */
export async function findSession(userId: string): Promise<UserSession | null> {
  const user = await findUserById(userId);
  return user ? toSession(user) : null;
}
