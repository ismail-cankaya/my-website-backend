import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../../src/database/prisma.js";
import { resetDatabase } from "./resetDatabase.js";

function projectTranslation(locale: "tr" | "en", slug: string) {
  return {
    locale,
    slug,
    title: "Title",
    category: "Category",
    headline: "Headline",
    summary: "Summary",
    platform: "Web",
    role: "Design and development",
    problem: "Problem",
    solution: "Solution",
    result: "Result",
  };
}

function postTranslation(locale: "tr" | "en", slug: string) {
  return {
    locale,
    slug,
    title: "Title",
    excerpt: "Excerpt",
    author: "Team",
    tags: ["web"],
    body: { type: "doc", content: [] },
  };
}

function createProject(slug: string) {
  return prisma.project.create({
    data: {
      // Only the published rows matter here; the draft is an empty stub.
      draft: { create: { content: {}, sortOrder: 0 } },
      year: 2026,
      technologies: ["Next.js"],
      sortOrder: 1,
      visual: "dashboard",
      translations: { create: [projectTranslation("tr", slug)] },
    },
  });
}

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("database schema", () => {
  it("rejects a second project with the same slug in one language", async () => {
    await createProject("ayni");

    await expect(createProject("ayni")).rejects.toMatchObject({ code: "P2002" });
  });

  it("allows the same slug in two languages of one post", async () => {
    const post = await prisma.post.create({
      data: {
        // Only the published rows matter here; the draft is an empty stub.
        draft: { create: { content: {} } },
        type: "BLOG",
        cover: "code",
        translations: {
          create: [postTranslation("tr", "nextjs-16"), postTranslation("en", "nextjs-16")],
        },
      },
      include: { translations: true },
    });

    expect(post.translations).toHaveLength(2);
  });

  it("deletes translations and metrics with their project", async () => {
    const project = await prisma.project.create({
      data: {
        // Only the published rows matter here; the draft is an empty stub.
        draft: { create: { content: {}, sortOrder: 0 } },
        year: 2026,
        technologies: [],
        sortOrder: 1,
        visual: "chart",
        translations: { create: [projectTranslation("tr", "silinecek")] },
        metrics: {
          create: [
            {
              position: 1,
              value: 40,
              format: "percent",
              translations: { create: [{ locale: "tr", label: "daha az" }] },
            },
          ],
        },
      },
    });

    await prisma.project.delete({ where: { id: project.id } });

    expect(await prisma.projectTranslation.count()).toBe(0);
    expect(await prisma.projectMetric.count()).toBe(0);
    expect(await prisma.projectMetricTranslation.count()).toBe(0);
  });

  it("rejects a second translation in the same language", async () => {
    const project = await createProject("ilk");

    const secondTurkish = prisma.projectTranslation.create({
      data: { ...projectTranslation("tr", "ikinci"), projectId: project.id },
    });

    await expect(secondTurkish).rejects.toMatchObject({ code: "P2002" });
  });
});
