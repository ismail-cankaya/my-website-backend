export type HealthReport = {
  status: "ok" | "degraded";
  database: "ok" | "unreachable";
};
