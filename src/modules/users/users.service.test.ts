import { beforeEach, describe, expect, it, vi } from "vitest";

import { ValidationError } from "../../shared/errors/index.js";
import { hashPassword, verifyPassword } from "./password.js";
import { createUser, findUserByEmail } from "./users.repository.js";
import { createAdmin, verifyCredentials } from "./users.service.js";

// No database and no real hashing: both are replaced by fakes.
vi.mock("./users.repository.js", () => ({
  createUser: vi.fn(),
  findUserByEmail: vi.fn(),
  findUserById: vi.fn(),
  updatePassword: vi.fn(),
}));
vi.mock("./password.js", () => ({ hashPassword: vi.fn(), verifyPassword: vi.fn() }));

const createUserMock = vi.mocked(createUser);
const findUserByEmailMock = vi.mocked(findUserByEmail);
const hashPasswordMock = vi.mocked(hashPassword);
const verifyPasswordMock = vi.mocked(verifyPassword);

beforeEach(() => {
  vi.clearAllMocks();
  hashPasswordMock.mockResolvedValue("$argon2id$fake");
  verifyPasswordMock.mockResolvedValue(false);
});

describe("verifyCredentials", () => {
  it("checks a dummy hash when the email is unknown", async () => {
    findUserByEmailMock.mockResolvedValue(null);

    const session = await verifyCredentials("nobody@example.com", "any password");

    expect(session).toBeNull();
    expect(verifyPasswordMock).toHaveBeenCalledTimes(1);
  });
});

describe("createAdmin", () => {
  it("rejects a short password", async () => {
    const admin = { email: "admin@example.com", name: "Admin", password: "a".repeat(11) };

    await expect(createAdmin(admin)).rejects.toBeInstanceOf(ValidationError);
    expect(createUserMock).not.toHaveBeenCalled();
  });

  it("rejects a password longer than 1024 characters", async () => {
    const admin = { email: "admin@example.com", name: "Admin", password: "a".repeat(1025) };

    await expect(createAdmin(admin)).rejects.toBeInstanceOf(ValidationError);
    expect(createUserMock).not.toHaveBeenCalled();
  });

  it("normalizes the email", async () => {
    createUserMock.mockResolvedValue({
      id: "id",
      email: "admin@example.com",
      name: "Admin",
      passwordHash: "$argon2id$fake",
      tokenVersion: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await createAdmin({ email: "  Admin@Example.COM ", name: "Admin", password: "a".repeat(12) });

    expect(createUserMock).toHaveBeenCalledWith(
      expect.objectContaining({ email: "admin@example.com" }),
    );
  });
});
