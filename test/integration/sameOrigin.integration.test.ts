import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import { createAdmin } from "../../src/modules/users/users.service.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn, TEST_ORIGIN } from "./signIn.js";

const app = createApp();
const LOGIN = "/api/v1/auth/login";
const EMAIL = "origin-admin@example.com";
const PASSWORD = "a long admin password";

beforeEach(async () => {
  await resetDatabase();
  await createAdmin({ email: EMAIL, name: "Admin", password: PASSWORD });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Origin check (CSRF)", () => {
  it("refuses a sign-in without an Origin", async () => {
    const response = await request(app).post(LOGIN).send({ email: EMAIL, password: PASSWORD });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN_ORIGIN");
  });

  it("refuses a sign-in from another site", async () => {
    const response = await request(app)
      .post(LOGIN)
      .set("Origin", "https://evil.example")
      .send({ email: EMAIL, password: PASSWORD });

    expect(response.status).toBe(403);
  });

  it("accepts a sign-in from the site", async () => {
    const response = await request(app)
      .post(LOGIN)
      .set("Origin", TEST_ORIGIN)
      .send({ email: EMAIL, password: PASSWORD });

    expect(response.status).toBe(200);
  });

  it("refuses an admin write from another site, even with a session", async () => {
    const { agent } = await signIn(app);
    const before = await agent.get("/api/v1/admin/projects");

    const response = await agent
      .post("/api/v1/admin/projects")
      .set("Origin", "https://evil.example")
      .send({ content: {} });
    const after = await agent.get("/api/v1/admin/projects");

    expect(response.status).toBe(403);
    expect(after.body.data).toHaveLength(before.body.data.length);
  });

  it("does not ask public reads for an Origin", async () => {
    const response = await request(app).get("/api/v1/projects?locale=tr");

    expect(response.status).toBe(200);
  });
});
