import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password.js";

const PASSWORD = "correct horse battery staple";

describe("password", () => {
  it("hashes with argon2id", async () => {
    const hash = await hashPassword(PASSWORD);

    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(hash).not.toContain(PASSWORD);
  });

  it("verifies the right password only", async () => {
    const hash = await hashPassword(PASSWORD);

    await expect(verifyPassword(hash, PASSWORD)).resolves.toBe(true);
    await expect(verifyPassword(hash, "wrong password")).resolves.toBe(false);
  });

  it("returns false for a malformed hash", async () => {
    await expect(verifyPassword("not-a-hash", PASSWORD)).resolves.toBe(false);
  });
});
