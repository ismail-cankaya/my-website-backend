import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./shared/logger.js";

const server = createApp().listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "API listening");
});

// Graceful shutdown: stop taking new requests, let the open ones finish, then exit.
function shutDown(signal: NodeJS.Signals): void {
  logger.info({ signal }, "Shutting down");
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
