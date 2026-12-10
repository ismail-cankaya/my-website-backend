import { pino, type DestinationStream, type Logger } from "pino";

import { env } from "../config/env.js";

// Secrets that travel in headers. They are replaced before a line is written,
// so a log file never holds a session that someone could reuse.
const REDACTED_PATHS = [
  "req.headers.cookie",
  "req.headers.authorization",
  'res.headers["set-cookie"]',
];

type LoggerOptions = {
  level: string;
  // Where the lines go; standard output when left out. Tests pass a stream they can read.
  destination?: DestinationStream;
};

export function createLogger({ level, destination }: LoggerOptions): Logger {
  const options = { level, redact: { paths: REDACTED_PATHS, censor: "[redacted]" } };

  return destination ? pino(options, destination) : pino(options);
}

// One JSON logger for the whole API. LOG_LEVEL=silent turns it off (tests).
export const logger = createLogger({ level: env.LOG_LEVEL });
