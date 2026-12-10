import { hash, verify } from "argon2";

/**
 * Turns a password into a one-way hash (argon2id, with a random salt inside it).
 * The library's defaults (64 MiB of memory, 3 passes) follow OWASP's advice:
 * slow enough on purpose that guessing billions of passwords is not practical.
 */
export async function hashPassword(password: string): Promise<string> {
  return hash(password);
}

/** True only for the right password. A broken hash is "no", never a crash. */
export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}
