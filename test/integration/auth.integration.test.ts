import { SignJWT } from "jose";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import { changePassword, createAdmin } from "../../src/modules/users/users.service.js";
import { resetDatabase } from "./resetDatabase.js";
import { TEST_ORIGIN } from "./signIn.js";

const EMAIL = "admin@example.com";
const PASSWORD = "a long admin password";
const LOGIN = "/api/v1/auth/login";
const ME = "/api/v1/auth/me";

type App = ReturnType<typeof createApp>;

function signIn(app: App, body: object = { email: EMAIL, password: PASSWORD }) {
  return request(app).post(LOGIN).set("Origin", TEST_ORIGIN).send(body);
}

// The session cookie as a browser would send it back: "session=…".
function getSessionCookie(response: request.Response): string {
  const setCookie = response.headers["set-cookie"] as unknown as string[];
  return setCookie[0].split(";")[0];
}

function toBase64Url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

let adminId: string;

beforeEach(async () => {
  await resetDatabase();
  const admin = await createAdmin({ email: EMAIL, name: "Admin", password: PASSWORD });
  adminId = admin.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/v1/auth/login", () => {
  it("signs in and sets a session cookie", async () => {
    const response = await signIn(createApp());
    const setCookie = response.headers["set-cookie"]?.[0] ?? "";

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { user: { id: adminId, email: EMAIL, name: "Admin" } } });
    expect(response.text).not.toContain("argon2");
    expect(setCookie.startsWith("session=")).toBe(true);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Strict");
    expect(setCookie).toContain("Path=/;");
    expect(setCookie).toContain("Max-Age=28800");
    expect(setCookie).not.toContain("Secure");
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const app = createApp();
    const wrongPassword = await signIn(app, { email: EMAIL, password: "not the password" });
    const unknownEmail = await signIn(app, { email: "nobody@example.com", password: PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body).toEqual({
      error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" },
    });
    expect(unknownEmail.status).toBe(wrongPassword.status);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it("accepts the email in any case and with spaces", async () => {
    const response = await signIn(createApp(), {
      email: "  Admin@Example.COM ",
      password: PASSWORD,
    });

    expect(response.status).toBe(200);
  });

  it("answers a malformed body with 400 and details", async () => {
    const app = createApp();
    const wrongType = await signIn(app, { email: 1, password: PASSWORD });
    const noBody = await request(app).post(LOGIN).set("Origin", TEST_ORIGIN);
    const formBody = await request(app)
      .post(LOGIN)
      .set("Origin", TEST_ORIGIN)
      .type("form")
      .send(`email=${EMAIL}&password=${PASSWORD}`);

    for (const response of [wrongType, noBody, formBody]) {
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(response.body.error.details.length).toBeGreaterThan(0);
    }
  });

  it("blocks the sixth failed attempt", async () => {
    const app = createApp();

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const response = await signIn(app, { email: EMAIL, password: "not the password" });
      expect(response.status).toBe(401);
    }
    const sixth = await signIn(app);

    expect(sixth.status).toBe(429);
    expect(sixth.body.error.code).toBe("TOO_MANY_REQUESTS");
    expect(sixth.headers["retry-after"]).toBeDefined();

    // Another app has its own counter: the limit does not leak between them.
    expect((await signIn(createApp())).status).toBe(200);
  });
});

describe("GET /api/v1/auth/me", () => {
  it("answers with the user when the cookie is sent, 401 without it", async () => {
    const app = createApp();
    const cookie = getSessionCookie(await signIn(app));

    const withCookie = await request(app).get(ME).set("Cookie", cookie);
    const withoutCookie = await request(app).get(ME);

    expect(withCookie.status).toBe(200);
    expect(withCookie.body).toEqual({
      data: { user: { id: adminId, email: EMAIL, name: "Admin" } },
    });
    expect(withoutCookie.status).toBe(401);
    expect(withoutCookie.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("drops old sessions after a password change", async () => {
    const app = createApp();
    const cookie = getSessionCookie(await signIn(app));

    await changePassword({ email: EMAIL, password: "a brand new password" });

    expect((await request(app).get(ME).set("Cookie", cookie)).status).toBe(401);
  });

  it("drops the session of a deleted user", async () => {
    const app = createApp();
    const cookie = getSessionCookie(await signIn(app));

    await prisma.user.delete({ where: { id: adminId } });

    expect((await request(app).get(ME).set("Cookie", cookie)).status).toBe(401);
  });

  it("answers forged or broken cookies with 401", async () => {
    const otherKey = new TextEncoder().encode("another-secret-of-at-least-32-characters!");
    const forged = await new SignJWT({ ver: 0 })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(adminId)
      .setIssuer("my-website-backend")
      .setAudience("my-website-admin")
      .setExpirationTime("1h")
      .sign(otherKey);
    const unsigned = `${toBase64Url({ alg: "none" })}.${toBase64Url({ sub: adminId, ver: 0 })}.`;

    for (const token of ["abc", forged, unsigned]) {
      const response = await request(createApp()).get(ME).set("Cookie", `session=${token}`);

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("UNAUTHENTICATED");
    }
  });
});

describe("POST /api/v1/auth/logout", () => {
  it("clears the cookie, also when nobody is signed in", async () => {
    const app = createApp();
    const cookie = getSessionCookie(await signIn(app));

    const logout = () => request(app).post("/api/v1/auth/logout").set("Origin", TEST_ORIGIN);
    const signedIn = await logout().set("Cookie", cookie);
    const signedOut = await logout();

    expect(signedIn.status).toBe(204);
    expect(signedIn.headers["set-cookie"]?.[0]).toMatch(/^session=;.*Expires=Thu, 01 Jan 1970/);
    expect(signedOut.status).toBe(204);
  });
});
