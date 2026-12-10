import { describe, expect, it } from "vitest";

import { getSessionCookieOptions } from "./sessionCookie.js";

describe("getSessionCookieOptions", () => {
  it("is secure only in production", () => {
    expect(getSessionCookieOptions(true).secure).toBe(true);
    expect(getSessionCookieOptions(false).secure).toBe(false);
  });

  it("keeps the cookie away from scripts and other sites", () => {
    expect(getSessionCookieOptions(false)).toEqual({
      httpOnly: true,
      sameSite: "strict",
      path: "/api/v1",
      maxAge: 8 * 60 * 60 * 1000,
      secure: false,
    });
  });
});
