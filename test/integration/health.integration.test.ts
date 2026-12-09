import { createServer, type Server, type Socket } from "node:net";
import type { AddressInfo } from "node:net";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";

afterAll(async () => {
  await prisma.$disconnect();
});

describe("GET /api/v1/health", () => {
  it("reports that the API and the database are up", async () => {
    const response = await request(createApp()).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { status: "ok", database: "ok" } });
  });
});

// A server that accepts connections and never answers: what a database host
// behind a broken network looks like (no "connection refused", only silence).
describe("GET /api/v1/health when the database host does not answer", () => {
  const openSockets = new Set<Socket>();
  let silentServer: Server;
  let silentPort: number;

  beforeAll(async () => {
    silentServer = createServer((socket) => openSockets.add(socket));
    await new Promise<void>((resolve) => silentServer.listen(0, "127.0.0.1", resolve));
    silentPort = (silentServer.address() as AddressInfo).port;
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    openSockets.forEach((socket) => socket.destroy());
    silentServer.close();
  });

  it("answers 503 instead of waiting forever", { timeout: 15_000 }, async () => {
    vi.stubEnv("DATABASE_URL", `postgresql://user:secret@127.0.0.1:${silentPort}/silent`);
    // Load the app again, so its database client reads the stubbed address.
    vi.resetModules();
    const { createApp: createAppWithSilentDatabase } = await import("../../src/app.js");

    const response = await request(createAppWithSilentDatabase()).get("/api/v1/health");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ data: { status: "degraded", database: "unreachable" } });
  });
});
