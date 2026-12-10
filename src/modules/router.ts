import { Router } from "express";
import { healthRouter } from "./health/health.routes.js";

// Every feature module mounts its routes here; app.ts serves them under /api/v1.
export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
