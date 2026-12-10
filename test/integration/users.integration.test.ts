import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "../../src/database/prisma.js";
import {
  changePassword,
  createAdmin,
  verifyCredentials,
} from "../../src/modules/users/users.service.js";
import { resetDatabase } from "./resetDatabase.js";

const PASSWORD = "first password 123";
const NEW_PASSWORD = "second password 456";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("admin accounts", () => {
  it("creates an admin with a hashed password", async () => {
    const admin = await createAdmin({
      email: "admin@example.com",
      name: "Admin",
      password: PASSWORD,
    });
    const row = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });

    expect(admin).toEqual({ id: row.id, email: "admin@example.com", name: "Admin" });
    expect(row.passwordHash).not.toBe(PASSWORD);
    expect(row.passwordHash.startsWith("$argon2id$")).toBe(true);
    expect(row.tokenVersion).toBe(0);
  });

  it("refuses a second admin with the same email", async () => {
    await createAdmin({ email: "admin@example.com", name: "Admin", password: PASSWORD });

    await expect(
      createAdmin({ email: "ADMIN@example.com", name: "Other", password: PASSWORD }),
    ).rejects.toMatchObject({ code: "EMAIL_TAKEN", status: 409 });
  });

  it("changing the password bumps the token version", async () => {
    const admin = await createAdmin({
      email: "admin@example.com",
      name: "Admin",
      password: PASSWORD,
    });

    await changePassword({ email: "admin@example.com", password: NEW_PASSWORD });

    const row = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(row.tokenVersion).toBe(1);
    await expect(verifyCredentials("admin@example.com", PASSWORD)).resolves.toBeNull();
    await expect(verifyCredentials("admin@example.com", NEW_PASSWORD)).resolves.toEqual({
      user: admin,
      tokenVersion: 1,
    });
  });

  it("refuses to change the password of an unknown email", async () => {
    await expect(
      changePassword({ email: "nobody@example.com", password: NEW_PASSWORD }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
