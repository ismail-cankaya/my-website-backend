import { pinoHttp } from "pino-http";
import { logger } from "../logger.js";

// Writes one log line per request: method, address, status and duration.
export const requestLogger = pinoHttp({ logger });
