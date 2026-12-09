import type { Request, Response } from "express";
import { getHealth } from "./health.service.js";

// 503 Service Unavailable tells load balancers and monitors to stop sending traffic.
export async function showHealth(_request: Request, response: Response): Promise<void> {
  const report = await getHealth();
  const status = report.status === "ok" ? 200 : 503;

  response.status(status).json({ data: report });
}
