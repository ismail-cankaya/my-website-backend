import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { pinoHttp } from "pino-http";
import { logger } from "../logger.js";

// Every request gets an id: it is in the request's log line and in the
// X-Request-Id response header, so a failed response can be found in the log.
function createRequestId(_request: IncomingMessage, response: ServerResponse): string {
  const requestId = randomUUID();
  response.setHeader("X-Request-Id", requestId);
  return requestId;
}

// Writes one log line per request: method, address, status and duration.
export const requestLogger = pinoHttp({ logger, genReqId: createRequestId });
