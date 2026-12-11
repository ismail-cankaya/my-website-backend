import { describe, expect, it } from "vitest";

import { toIsoDate } from "./date.js";

describe("toIsoDate", () => {
  it("formats the date like the frontend", () => {
    expect(toIsoDate(new Date("2026-12-04T00:00:00Z"))).toBe("2026-12-04");
  });

  it("uses the UTC day, not the server's local day", () => {
    expect(toIsoDate(new Date("2026-12-04T23:30:00Z"))).toBe("2026-12-04");
  });
});
