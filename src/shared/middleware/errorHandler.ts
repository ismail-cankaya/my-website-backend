import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/index.js";
import { logger } from "../logger.js";

const internalError = new AppError({
  code: "INTERNAL_ERROR",
  message: "Internal server error",
  status: 500,
});

// Errors thrown by express.json() carry a "type" field instead of a class.
const BODY_PARSER_ERRORS: Record<string, AppError> = {
  "entity.parse.failed": new AppError({
    code: "INVALID_JSON",
    message: "The request body is not valid JSON",
    status: 400,
  }),
  "entity.too.large": new AppError({
    code: "PAYLOAD_TOO_LARGE",
    message: "The request body is too large",
    status: 413,
  }),
};

const unsupportedMediaType = new AppError({
  code: "UNSUPPORTED_MEDIA_TYPE",
  message: "The request body uses an unsupported charset or encoding",
  status: 415,
});

function getBodyParserError(error: unknown): AppError | undefined {
  if (typeof error !== "object" || error === null || !("type" in error)) return undefined;
  return typeof error.type === "string" ? BODY_PARSER_ERRORS[error.type] : undefined;
}

// Express and its middleware mark errors caused by the request with a 4xx
// `status` and `expose: true` (the http-errors convention).
function getClientError(error: unknown): AppError | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  if (!("status" in error) || !("expose" in error)) return undefined;
  if (typeof error.status !== "number" || error.expose !== true) return undefined;
  if (error.status < 400 || error.status > 499) return undefined;

  if (error.status === 415) return unsupportedMediaType;
  return new AppError({
    code: "BAD_REQUEST",
    message: "The request could not be read",
    status: error.status,
  });
}

// Express's router throws a URIError (status 400, but without `expose`) when
// an address holds a broken percent sequence such as /projects/%ZZ.
const malformedAddress = new AppError({
  code: "BAD_REQUEST",
  message: "The request address could not be decoded",
  status: 400,
});

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const bodyParserError = getBodyParserError(error);
  if (bodyParserError) return bodyParserError;

  if (error instanceof URIError) return malformedAddress;

  const clientError = getClientError(error);
  if (clientError) return clientError;

  // Unexpected: the details go to the log, never to the response.
  logger.error({ err: error }, "Unhandled error");
  return internalError;
}

/**
 * The single place that turns an error into a response:
 * { "error": { "code": "NOT_FOUND", "message": "..." } }
 * A ValidationError also lists the wrong fields in "details".
 * Express recognises it as an error handler because it takes four parameters.
 */
export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  // The response has already started: only Express can close it now.
  if (response.headersSent) {
    next(error);
    return;
  }

  const appError = toAppError(error);
  const { code, message, details } = appError;

  response.status(appError.status).json({
    error: details ? { code, message, details } : { code, message },
  });
}
