import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { NotFoundError } from "../errors/index.js";
import { errorHandler } from "./errorHandler.js";

function appThatThrows(error: Error) {
  const app = express();
  app.get("/boom", () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe("errorHandler", () => {
  it("answers an AppError with its own status and code", async () => {
    const response = await request(appThatThrows(new NotFoundError("Project not found"))).get(
      "/boom",
    );

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: "NOT_FOUND", message: "Project not found" },
    });
  });

  it("hides the details of an unexpected error", async () => {
    const response = await request(appThatThrows(new Error("db password leaked"))).get("/boom");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: "INTERNAL_ERROR", message: "Internal server error" },
    });
    expect(response.text).not.toContain("db password leaked");
  });

  it("forwards an error thrown in an async handler", async () => {
    const app = express();
    app.get("/boom", async () => {
      await Promise.resolve();
      throw new NotFoundError("Post not found");
    });
    app.use(errorHandler);

    const response = await request(app).get("/boom");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});
