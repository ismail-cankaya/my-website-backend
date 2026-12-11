import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { createApiRouter } from "./modules/router.js";
import { errorHandler } from "./shared/middleware/errorHandler.js";
import { notFoundHandler } from "./shared/middleware/notFoundHandler.js";
import { requestLogger } from "./shared/middleware/requestLogger.js";

/**
 * Builds the Express app without opening a port, so tests can call it directly.
 * The order of the middleware is the order a request passes through them.
 */
export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  // Behind a proxy, request.ip (and so the login rate limit) must be the
  // visitor's address, not the proxy's.
  if (env.TRUST_PROXY > 0) app.set("trust proxy", env.TRUST_PROXY);
  // First, so every request is logged: also the ones cors or a body parser end early.
  app.use(requestLogger);
  app.use(helmet());
  // An array (not a string) makes cors answer only a matching Origin.
  app.use(cors({ origin: [new URL(env.FRONTEND_URL).origin] }));
  // JSON bodies are read in the routers (src/modules/router.ts): admin routes
  // accept larger bodies than public ones.
  // Reads the Cookie header into request.cookies (the session cookie).
  app.use(cookieParser());

  app.use("/api/v1", createApiRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
