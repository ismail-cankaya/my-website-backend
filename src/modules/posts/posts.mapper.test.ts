import { describe, expect, it } from "vitest";

import { toIsoDate, toLocalizedPost, toPostSummary } from "./posts.mapper.js";
import type { PostRecord } from "./posts.repository.js";

const POST_ID = "01900000-0000-7000-8000-000000000002";
const PUBLISHED_AT = new Date("2026-12-04T00:00:00Z");
const BODY = { type: "doc", content: [{ type: "paragraph" }] };

function translation(locale: "tr" | "en", slug: string, title: string) {
  return {
    id: `${POST_ID}-${locale}`,
    postId: POST_ID,
    locale,
    slug,
    title,
    excerpt: "Excerpt",
    author: "Team",
    tags: ["web"],
    body: BODY,
  };
}

function buildRecord(): PostRecord {
  return {
    id: POST_ID,
    type: "NEWS",
    cover: "code",
    status: "PUBLISHED",
    publishedAt: PUBLISHED_AT,
    createdAt: PUBLISHED_AT,
    updatedAt: PUBLISHED_AT,
    translations: [
      translation("tr", "yeni-surum", "Yeni sürüm"),
      translation("en", "new-release", "New release"),
    ],
  };
}

describe("posts mapper", () => {
  it("formats the date like the frontend", () => {
    expect(toIsoDate(new Date("2026-12-04T00:00:00Z"))).toBe("2026-12-04");
  });

  it("lowercases the post type", () => {
    expect(toPostSummary(buildRecord(), "tr").type).toBe("news");
  });

  it("leaves the body out of a summary", () => {
    const summary = toPostSummary(buildRecord(), "en");

    expect(summary).toMatchObject({
      title: "New release",
      slug: "new-release",
      publishedAt: "2026-12-04",
      slugs: { tr: "yeni-surum", en: "new-release" },
    });
    expect(summary).not.toHaveProperty("body");
    expect(summary).not.toHaveProperty("status");
  });

  it("keeps the body of a full post", () => {
    expect(toLocalizedPost(buildRecord(), "tr").body).toEqual(BODY);
  });
});
