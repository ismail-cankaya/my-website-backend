import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import { resetDatabase } from "./resetDatabase.js";

const app = createApp();

function translation(locale: "tr" | "en", slug: string) {
  return {
    locale,
    slug,
    title: "Title",
    category: "Category",
    headline: "Headline",
    summary: "Summary",
    platform: "Web",
    role: "Role",
    problem: "Problem",
    solution: "Solution",
    result: "Result",
  };
}

// The sample content, plus two projects the API must never show:
// a draft, and a published project written in one language only.
beforeAll(async () => {
  await resetDatabase();
  await seedDatabase(prisma);
  await prisma.project.create({
    data: {
      // Only the published rows matter here; the draft is an empty stub.
      draft: { create: { content: {}, sortOrder: 0 } },
      year: 2026,
      technologies: [],
      sortOrder: 0,
      visual: "chart",
      isFeatured: true,
      status: "DRAFT",
      translations: {
        create: [translation("tr", "taslak-proje"), translation("en", "draft-project")],
      },
    },
  });
  await prisma.project.create({
    data: {
      // Only the published rows matter here; the draft is an empty stub.
      draft: { create: { content: {}, sortOrder: 0 } },
      year: 2026,
      technologies: [],
      sortOrder: 0,
      visual: "grid",
      isFeatured: true,
      status: "PUBLISHED",
      publishedAt: new Date("2026-01-01T00:00:00Z"),
      translations: { create: [translation("tr", "yarim-proje")] },
    },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("GET /api/v1/projects", () => {
  it("lists published projects in order", async () => {
    const response = await request(app).get("/api/v1/projects?locale=tr");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(4);
    expect(response.body.data.map((project: { order: number }) => project.order)).toEqual([
      1, 2, 3, 4,
    ]);
    expect(response.body.data[0]).toMatchObject({
      slug: "gorev-takibi",
      title: "Görev Takibi",
      slugs: { tr: "gorev-takibi", en: "task-tracker" },
      metrics: [
        { value: 40, format: "percent", label: "daha az toplantı süresi" },
        { value: 3, format: "multiplier", label: "daha hızlı teslim" },
        { value: 1200, format: "number", label: "günlük aktif kullanıcı" },
      ],
    });
  });

  it("filters featured projects", async () => {
    const featured = await request(app).get("/api/v1/projects?locale=tr&featured=true");
    const invalid = await request(app).get("/api/v1/projects?locale=tr&featured=yes");

    expect(featured.status).toBe(200);
    expect(featured.body.data).toHaveLength(3);
    expect(featured.body.data.every((project: { isFeatured: boolean }) => project.isFeatured)).toBe(
      true,
    );
    expect(invalid.status).toBe(400);
  });

  it("rejects a missing or unknown locale", async () => {
    for (const query of ["", "?locale=de"]) {
      const response = await request(app).get(`/api/v1/projects${query}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(response.body.error.details[0].path).toBe("locale");
    }
  });
});

describe("GET /api/v1/projects/:slug", () => {
  it("finds a project by a slug from the other language", async () => {
    const response = await request(app).get("/api/v1/projects/gorev-takibi?locale=en");

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ slug: "task-tracker", title: "Task Tracker" });
  });

  it("hides drafts and incomplete projects", async () => {
    for (const slug of ["taslak-proje", "draft-project", "yarim-proje"]) {
      const response = await request(app).get(`/api/v1/projects/${slug}?locale=tr`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    }
  });

  it("answers 404 for an unknown Turkish slug and 400 for an overlong one", async () => {
    const turkish = await request(app).get("/api/v1/projects/%C3%A7ay?locale=tr");
    const overlong = await request(app).get(`/api/v1/projects/${"a".repeat(201)}?locale=tr`);

    expect(turkish.status).toBe(404);
    expect(overlong.status).toBe(400);
  });

  it("answers a broken or control-character slug with 400, never 500", async () => {
    for (const slug of ["%ZZ", "%E0%A4%A", "a%00b"]) {
      const response = await request(app).get(`/api/v1/projects/${slug}?locale=tr`);

      expect(response.status).toBe(400);
    }
  });
});
