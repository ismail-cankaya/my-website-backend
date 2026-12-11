import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";

import { ForbiddenError } from "../errors/index.js";
import { createRequireSameOrigin } from "./requireSameOrigin.js";

const SITE = "http://localhost:3000";
const requireSameOrigin = createRequireSameOrigin(SITE);

// Only the two things the middleware reads: the method and the Origin header.
function fakeRequest(method: string, origin?: string): Request {
  const headers: Record<string, string | undefined> = { origin };
  return { method, get: (name: string) => headers[name.toLowerCase()] } as unknown as Request;
}

function run(method: string, origin?: string): NextFunction {
  const next = vi.fn();
  requireSameOrigin(fakeRequest(method, origin), {} as Response, next);
  return next;
}

function expectRefused(next: NextFunction): void {
  expect(next).toHaveBeenCalledTimes(1);
  const error: unknown = vi.mocked(next).mock.calls[0][0];
  expect(error).toBeInstanceOf(ForbiddenError);
  expect(error).toMatchObject({ status: 403, code: "FORBIDDEN_ORIGIN" });
}

describe("requireSameOrigin", () => {
  it("lets GET, HEAD and OPTIONS through without an Origin", () => {
    for (const method of ["GET", "HEAD", "OPTIONS"]) {
      expect(run(method)).toHaveBeenCalledWith();
    }
  });

  it("lets a POST from the allowed origin through", () => {
    expect(run("POST", SITE)).toHaveBeenCalledWith();
  });

  it("refuses a POST without an Origin", () => {
    expectRefused(run("POST"));
  });

  it("refuses PUT and DELETE from another origin", () => {
    expectRefused(run("PUT", "https://evil.example"));
    expectRefused(run("DELETE", "https://evil.example"));
  });

  it("compares whole origins", () => {
    expectRefused(run("POST", "http://localhost:3000.evil.com"));
    expectRefused(run("POST", "http://localhost:30001"));
  });
});
