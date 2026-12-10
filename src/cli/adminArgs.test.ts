import { describe, expect, it } from "vitest";

import { parseAdminArgs } from "./adminArgs.js";

describe("parseAdminArgs", () => {
  it("reads --email and --name", () => {
    const args = parseAdminArgs(
      ["--email", "admin@example.com", "--name", "Ad Soyad"],
      ["email", "name"],
    );

    expect(args).toEqual({ email: "admin@example.com", name: "Ad Soyad" });
  });

  it("fails without --email", () => {
    expect(() => parseAdminArgs(["--name", "Ad Soyad"], ["email", "name"])).toThrow(/--email/);
  });
});
