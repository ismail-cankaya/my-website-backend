import { beforeEach, describe, expect, it, vi } from "vitest";

import { findSession } from "../users/users.service.js";
import { getSessionUser } from "./auth.service.js";
import { signSessionToken } from "./token.js";

// The users module is replaced by a fake: no database.
vi.mock("../users/users.service.js", () => ({
  findSession: vi.fn(),
  verifyCredentials: vi.fn(),
}));

const findSessionMock = vi.mocked(findSession);
const USER = {
  id: "01900000-0000-7000-8000-000000000004",
  email: "admin@example.com",
  name: "Admin",
};

beforeEach(() => {
  findSessionMock.mockReset();
});

describe("getSessionUser", () => {
  it("accepts a token of the current password", async () => {
    findSessionMock.mockResolvedValue({ user: USER, tokenVersion: 0 });
    const token = await signSessionToken({ userId: USER.id, tokenVersion: 0 });

    await expect(getSessionUser(token)).resolves.toEqual(USER);
  });

  it("rejects a token from before a password change", async () => {
    findSessionMock.mockResolvedValue({ user: USER, tokenVersion: 1 });
    const token = await signSessionToken({ userId: USER.id, tokenVersion: 0 });

    await expect(getSessionUser(token)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("rejects a missing token", async () => {
    await expect(getSessionUser(undefined)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
    expect(findSessionMock).not.toHaveBeenCalled();
  });
});
