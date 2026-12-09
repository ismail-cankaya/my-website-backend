import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";

const app = createApp();

describe("createApp", () => {
  it("answers an unknown address with a 404 JSON error", async () => {
    const response = await request(app).get("/api/v1/nope");

    expect(response.status).toBe(404);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("answers a broken JSON body with 400 INVALID_JSON", async () => {
    const response = await request(app)
      .post("/api/v1/nope")
      .set("Content-Type", "application/json")
      .send('{"a":');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_JSON");
  });

  it("answers a body over 100 kb with 413 PAYLOAD_TOO_LARGE", async () => {
    const body = JSON.stringify({ text: "a".repeat(101 * 1024) });

    const response = await request(app)
      .post("/api/v1/nope")
      .set("Content-Type", "application/json")
      .send(body);

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });

  it("answers a body in an unsupported charset with 415, not a server error", async () => {
    const response = await request(app)
      .post("/api/v1/nope")
      .set("Content-Type", "application/json; charset=latin1")
      .send('{"a":1}');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe("UNSUPPORTED_MEDIA_TYPE");
  });

  it("answers a body in an unknown compression with 415, not a server error", async () => {
    const response = await request(app)
      .post("/api/v1/nope")
      .set("Content-Type", "application/json")
      .set("Content-Encoding", "xyz")
      .send('{"a":1}');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe("UNSUPPORTED_MEDIA_TYPE");
  });

  it("gives every response a request id, even one the body parser rejected", async () => {
    const response = await request(app)
      .post("/api/v1/nope")
      .set("Content-Type", "application/json")
      .send('{"a":');

    expect(response.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("lets the frontend call the API from a browser", async () => {
    const response = await request(app).get("/api/v1/nope").set("Origin", "http://localhost:3000");

    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
  });

  it("does not let another site call the API from a browser", async () => {
    const response = await request(app).get("/api/v1/nope").set("Origin", "https://evil.example");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("sends security headers and hides the framework", async () => {
    const response = await request(app).get("/api/v1/nope");

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-powered-by"]).toBeUndefined();
  });
});
