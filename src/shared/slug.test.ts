import { describe, expect, it } from "vitest";

import { publishedSlugSchema } from "./slug.js";

describe("publishedSlugSchema", () => {
  it("accepts lower-case words joined by hyphens", () => {
    for (const slug of ["gorev-takibi", "nextjs-16", "crm"]) {
      expect(publishedSlugSchema.safeParse(slug).success, slug).toBe(true);
    }
  });

  it("refuses Turkish letters, capitals, spaces and stray hyphens", () => {
    for (const slug of ["görev", "Gorev", "a b", "a--b", "-a", "a-", ""]) {
      expect(publishedSlugSchema.safeParse(slug).success, slug).toBe(false);
    }
  });

  it("refuses more than 200 characters", () => {
    expect(publishedSlugSchema.safeParse("a".repeat(201)).success).toBe(false);
  });
});
