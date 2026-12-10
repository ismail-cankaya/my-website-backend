import { logger } from "../../shared/logger.js";
import { pingDatabase } from "./health.repository.js";
import type { HealthReport } from "./health.types.js";

/**
 * Reports whether the API can do its job. A database that does not answer is
 * a result to report, not an error to throw: the health check itself must work.
 */
export async function getHealth(): Promise<HealthReport> {
  try {
    await pingDatabase();
    return { status: "ok", database: "ok" };
  } catch (error) {
    logger.warn({ err: error }, "Database is unreachable");
    return { status: "degraded", database: "unreachable" };
  }
}
