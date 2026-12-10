import express, { type Request, type Response } from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { errorHandler } from "./errorHandler.js";
import { getValidated, validate } from "./validate.js";

const pageQuery = z.object({ page: z.coerce.number() });
const searchQuery = z.object({ locale: z.enum(["tr", "en"]), page: z.coerce.number().int() });
const loginBody = z.object({ email: z.string() });

function appWith(path: string, method: "get" | "post", handler: express.RequestHandler) {
  const app = express();
  app.use(express.json());
  app[method](path, handler, (_request: Request, response: Response) => {
    response.status(204).end();
  });
  app.use(errorHandler);
  return app;
}

describe("validate", () => {
  it("passes the parsed query to the handler", async () => {
    let seen: unknown;
    const app = express();
    app.get("/items", validate({ query: pageQuery }), (_request, response) => {
      seen = getValidated(response, "query", pageQuery);
      response.status(204).end();
    });
    app.use(errorHandler);

    const response = await request(app).get("/items?page=2");

    expect(response.status).toBe(204);
    expect(seen).toEqual({ page: 2 });
  });

  it("answers 400 with every invalid field", async () => {
    const app = appWith("/search", "get", validate({ query: searchQuery }));

    const response = await request(app).get("/search?locale=de&page=abc");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.details).toHaveLength(2);
    expect(response.body.error.details).toContainEqual({
      path: "locale",
      message: expect.any(String),
    });
    expect(response.body.error.details).toContainEqual({
      path: "page",
      message: expect.any(String),
    });
  });

  it("reports a missing body at the root", async () => {
    const app = appWith("/login", "post", validate({ body: loginBody }));

    const response = await request(app).post("/login");

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].path).toBe("");
  });
});
