import { Writable } from "node:stream";

import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";

import { createLogger } from "../logger.js";
import { createRequestLogger } from "./requestLogger.js";

// Collects every log line in memory instead of printing it.
function createLogCollector() {
  const lines: string[] = [];
  const destination = new Writable({
    write(chunk: Buffer, _encoding, done) {
      lines.push(chunk.toString());
      done();
    },
  });
  return { destination, read: () => lines.join("") };
}

function appWithLog(destination: Writable) {
  const app = express();
  app.use(createRequestLogger(createLogger({ level: "info", destination })));
  app.get("/sign-in", (_request, response) => {
    response.setHeader("Set-Cookie", "session=secret-token; HttpOnly");
    response.status(204).end();
  });
  return app;
}

describe("requestLogger", () => {
  it("hides cookies and credentials sent with a request", async () => {
    const log = createLogCollector();

    await request(appWithLog(log.destination))
      .get("/sign-in")
      .set("Cookie", "session=secret-token")
      .set("Authorization", "Bearer secret-token");

    expect(log.read()).toContain("[redacted]");
    expect(log.read()).not.toContain("secret-token");
  });

  it("hides cookies the response sets", async () => {
    const log = createLogCollector();

    await request(appWithLog(log.destination)).get("/sign-in");

    expect(log.read()).toContain("[redacted]");
    expect(log.read()).not.toContain("secret-token");
  });
});
