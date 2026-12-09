import type { Request } from "express";
import { NotFoundError } from "../errors/index.js";

// Runs only when no route matched the request.
export function notFoundHandler(request: Request): never {
  throw new NotFoundError(`No route for ${request.method} ${request.path}`);
}
