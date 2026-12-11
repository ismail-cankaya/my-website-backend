import { SignJWT } from "jose";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SESSION_TTL_SECONDS, signSessionToken, verifySessionToken } from "./token.js";

const CLAIMS = { userId: "01900000-0000-7000-8000-000000000003", tokenVersion: 2 };

function toBase64Url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

afterEach(() => {
  vi.useRealTimers();
});

describe("session token", () => {
  it("round-trips the claims", async () => {
    const token = await signSessionToken(CLAIMS);

    await expect(verifySessionToken(token)).resolves.toEqual(CLAIMS);
  });

  it("rejects an expired token", async () => {
    vi.useFakeTimers();
    const token = await signSessionToken(CLAIMS);

    vi.advanceTimersByTime((SESSION_TTL_SECONDS + 1) * 1000);

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    const otherKey = new TextEncoder().encode("another-secret-of-at-least-32-characters!");
    const token = await new SignJWT({ ver: 2 })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(CLAIMS.userId)
      .setIssuer("my-website-backend")
      .setAudience("my-website-admin")
      .setExpirationTime("1h")
      .sign(otherKey);

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  it("rejects an unsigned token", async () => {
    const header = toBase64Url({ alg: "none", typ: "JWT" });
    const payload = toBase64Url({
      sub: CLAIMS.userId,
      ver: 2,
      iss: "my-website-backend",
      aud: "my-website-admin",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    await expect(verifySessionToken(`${header}.${payload}.`)).resolves.toBeNull();
  });

  it("rejects a token whose subject is not a UUID", async () => {
    const key = new TextEncoder().encode(process.env.JWT_SECRET);
    const token = await new SignJWT({ ver: 0 })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("admin")
      .setIssuer("my-website-backend")
      .setAudience("my-website-admin")
      .setExpirationTime("1h")
      .sign(key);

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  it("rejects garbage", async () => {
    await expect(verifySessionToken("abc")).resolves.toBeNull();
  });
});
