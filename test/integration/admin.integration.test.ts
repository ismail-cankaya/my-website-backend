import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import { resetDatabase } from "./resetDatabase.js";
import { TEST_ORIGIN } from "./signIn.js";

const app = createApp();

// A JSON body of about `kilobytes` KB.
function bodyOfSize(kilobytes: number) {
  return { padding: "x".repeat(kilobytes * 1024) };
}

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("/api/v1/admin", () => {
  it("refuses every admin route without a session", async () => {
    const list = await request(app).get("/api/v1/admin/projects");

    expect(list.status).toBe(401);
    expect(list.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("checks the session before reading a large body", async () => {
    const response = await request(app)
      .post("/api/v1/admin/projects")
      .set("Origin", TEST_ORIGIN)
      .send(bodyOfSize(200));

    expect(response.status).toBe(401);
  });

  it("keeps the 100kb limit outside admin", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .set("Origin", TEST_ORIGIN)
      .send(bodyOfSize(150));

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });
});
