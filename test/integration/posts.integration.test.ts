import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import { resetDatabase } from "./resetDatabase.js";

const app = createApp();

// Same day for both: their order must still be the same on every request.
const SAME_DAY = new Date("2026-09-01T00:00:00Z");

type Summary = { id: string; type: string; publishedAt: string };

function translations(slugPrefix: string) {
  return ["tr", "en"].map((locale) => ({
    locale: locale as "tr" | "en",
    slug: `${slugPrefix}-${locale}`,
    title: `Title ${slugPrefix}`,
    excerpt: "Excerpt",
    author: "Team",
    tags: [],
    body: { type: "doc", content: [] },
  }));
}

function createPost(slugPrefix: string, status: "DRAFT" | "PUBLISHED") {
  return prisma.post.create({
    data: {
      // Only the published rows matter here; the draft is an empty stub.
      draft: { create: { content: {} } },
      type: "BLOG",
      cover: "list",
      status,
      publishedAt: SAME_DAY,
      translations: { create: translations(slugPrefix) },
    },
  });
}

function getPosts(query: string) {
  return request(app).get(`/api/v1/posts?${query}`);
}

// The sample content (4 blog posts, 2 news), two blog posts on the same day and a draft.
beforeAll(async () => {
  await resetDatabase();
  await seedDatabase(prisma);
  await createPost("ayni-gun-1", "PUBLISHED");
  await createPost("ayni-gun-2", "PUBLISHED");
  await createPost("taslak", "DRAFT");
  // Published, but written in Turkish only: the API must not show it.
  await prisma.post.create({
    data: {
      // Only the published rows matter here; the draft is an empty stub.
      draft: { create: { content: {} } },
      type: "BLOG",
      cover: "list",
      status: "PUBLISHED",
      publishedAt: SAME_DAY,
      translations: { create: translations("yarim").filter((row) => row.locale === "tr") },
    },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("GET /api/v1/posts", () => {
  it("lists posts newest first without bodies", async () => {
    const response = await getPosts("locale=tr");
    const posts: Summary[] = response.body.data;

    expect(response.status).toBe(200);
    expect(posts).toHaveLength(8);
    expect(response.body.meta).toEqual({ page: 1, pageSize: 12, total: 8 });
    expect(posts[0]).toMatchObject({ publishedAt: "2026-12-04", type: "blog" });
    for (let index = 1; index < posts.length; index += 1) {
      expect(posts[index - 1].publishedAt >= posts[index].publishedAt).toBe(true);
    }
    expect(posts.some((post) => "body" in post)).toBe(false);
  });

  it("filters by type", async () => {
    const response = await getPosts("locale=tr&type=news");

    expect(response.body.data).toHaveLength(2);
    expect(response.body.data.every((post: Summary) => post.type === "news")).toBe(true);
    expect(response.body.meta.total).toBe(2);
  });

  it("pages through the list", async () => {
    const pages = await Promise.all(
      [1, 2, 3, 4, 5].map((page) => getPosts(`locale=tr&pageSize=2&page=${page}`)),
    );
    const ids = pages.flatMap((page) => page.body.data.map((post: Summary) => post.id));

    expect(new Set(ids).size).toBe(8);
    expect(pages[1].body.meta).toEqual({ page: 2, pageSize: 2, total: 8 });
    expect(pages[4].body.data).toEqual([]);
    expect(pages[4].body.meta.total).toBe(8);
  });

  it("keeps posts of the same day in the same order", async () => {
    const first = await getPosts("locale=tr&pageSize=50");
    const second = await getPosts("locale=tr&pageSize=50");

    expect(first.body.data.map((post: Summary) => post.id)).toEqual(
      second.body.data.map((post: Summary) => post.id),
    );
  });

  it("rejects bad paging values", async () => {
    const queries = ["page=0", "page=-1", "page=abc", "pageSize=0", "pageSize=2.5", "pageSize=51"];

    for (const query of queries) {
      const response = await getPosts(`locale=tr&${query}`);

      expect(response.status, query).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    }
  });
});

describe("GET /api/v1/posts/:slug", () => {
  it("returns a post with its body from any language's slug", async () => {
    const response = await request(app).get("/api/v1/posts/from-monolith-to-modules?locale=tr");

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      type: "blog",
      slug: "monolitten-servislere-gecis",
      title: "Monolitten servislere geçişte öğrendiklerimiz",
      slugs: { tr: "monolitten-servislere-gecis", en: "from-monolith-to-modules" },
    });
    expect(response.body.data.body.type).toBe("doc");
  });

  it("answers a broken or control-character slug with 400, never 500", async () => {
    for (const slug of ["%ZZ", "%E0%A4%A", "a%00b"]) {
      const response = await request(app).get(`/api/v1/posts/${slug}?locale=tr`);

      expect(response.status).toBe(400);
    }
  });

  it("hides drafts", async () => {
    const response = await request(app).get("/api/v1/posts/taslak-tr?locale=tr");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("hides a published post written in one language", async () => {
    const list = await getPosts("locale=tr&pageSize=50");
    const slugs = (list.body.data as Array<{ slug: string }>).map((post) => post.slug);
    const single = await request(app).get("/api/v1/posts/yarim-tr?locale=tr");

    expect(slugs).not.toContain("yarim-tr");
    expect(single.status).toBe(404);
  });
});
