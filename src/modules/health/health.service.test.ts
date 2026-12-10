import { beforeEach, describe, expect, it, vi } from "vitest";
import { pingDatabase } from "./health.repository.js";
import { getHealth } from "./health.service.js";

// The service is tested without a database: the repository is replaced by a fake.
vi.mock("./health.repository.js", () => ({ pingDatabase: vi.fn() }));

const pingDatabaseMock = vi.mocked(pingDatabase);

beforeEach(() => {
  pingDatabaseMock.mockReset();
});

describe("getHealth", () => {
  it("reports ok when the database answers", async () => {
    pingDatabaseMock.mockResolvedValue(undefined);

    await expect(getHealth()).resolves.toEqual({ status: "ok", database: "ok" });
  });

  it("reports degraded, without throwing, when the database is unreachable", async () => {
    pingDatabaseMock.mockRejectedValue(new Error("connect ECONNREFUSED 127.0.0.1:5434"));

    await expect(getHealth()).resolves.toEqual({ status: "degraded", database: "unreachable" });
  });
});
