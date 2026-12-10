import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { z } from "zod";

import { ValidationError, type ErrorDetail } from "../errors/index.js";

// The parts of a request a route can check. Each one gets its own Zod schema.
export type RequestParts = {
  params?: z.ZodType;
  query?: z.ZodType;
  body?: z.ZodType;
};

type PartName = keyof RequestParts;

const PART_NAMES: PartName[] = ["params", "query", "body"];

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- Express types are extended this way
  namespace Express {
    interface Locals {
      // What validate() checked and converted ("2" → 2), for the controller to read.
      validated?: Partial<Record<PartName, unknown>>;
    }
  }
}

/** Zod issues as the API's error details: { path: "translations.en.title", message }. */
export function toErrorDetails(issues: z.core.$ZodIssue[]): ErrorDetail[] {
  return issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
}

/**
 * Validation at the boundary: checks params, query and body before the
 * controller runs. A wrong request ends here with 400 and a list of every
 * wrong field. Express 5 makes req.query read-only, so the converted values
 * are kept in res.locals.validated.
 */
export function validate(parts: RequestParts): RequestHandler {
  return (request: Request, response: Response, next: NextFunction) => {
    const validated: Partial<Record<PartName, unknown>> = {};
    const details: ErrorDetail[] = [];

    for (const name of PART_NAMES) {
      const schema = parts[name];
      if (!schema) continue;

      const result = schema.safeParse(request[name]);
      if (result.success) validated[name] = result.data;
      else details.push(...toErrorDetails(result.error.issues));
    }

    if (details.length > 0) throw new ValidationError("Invalid request", details);

    response.locals.validated = validated;
    next();
  };
}

/**
 * Reads a part validate() has checked, typed by the same schema.
 * The schema argument only carries the type; it is not run again.
 */
export function getValidated<Schema extends z.ZodType>(
  response: Response,
  part: PartName,
  _schema: Schema,
): z.output<Schema> {
  const validated = response.locals.validated;

  // A route without validate() is a programming mistake, not a bad request.
  if (!validated || !(part in validated)) {
    throw new Error(`No validated ${part}: add validate() to the route`);
  }

  return validated[part] as z.output<Schema>;
}
