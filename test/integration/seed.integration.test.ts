import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { prisma } from "../../src/database/prisma.js";
import { toPostDraftContent } from "../../src/modules/posts/posts.draft.mapper.js";
import {
  postDraftContentSchema,
  postPublishSchema,
} from "../../src/modules/posts/posts.draft.schema.js";
import { toProjectDraftContent } from "../../src/modules/projects/projects.draft.mapper.js";
import { projectDraftContentSchema } from "../../src/modules/projects/projects.draft.schema.js";
import { projectInclude } from "../../src/modules/projects/projects.repository.js";
import { resetDatabase } from "./resetDatabase.js";

async function countRows() {
  return {
    projects: await prisma.project.count(),
    posts: await prisma.post.count(),
    projectTranslations: await prisma.projectTranslation.count(),
    postTranslations: await prisma.postTranslation.count(),
  };
}

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("seedDatabase", () => {
  it("writes every project and post in both languages", async () => {
    const summary = await seedDatabase(prisma);

    expect(summary).toEqual({ projects: 4, posts: 6 });
    expect(await countRows()).toEqual({
      projects: 4,
      posts: 6,
      projectTranslations: 8,
      postTranslations: 12,
    });
    expect(await prisma.post.count({ where: { type: "BLOG" } })).toBe(4);
    expect(await prisma.post.count({ where: { type: "NEWS" } })).toBe(2);
    expect(await prisma.project.count({ where: { status: "PUBLISHED" } })).toBe(4);
    expect(await prisma.post.count({ where: { status: "PUBLISHED" } })).toBe(6);
  });

  it("keeps metric numbers in one place", async () => {
    await seedDatabase(prisma);

    const translation = await prisma.projectTranslation.findUniqueOrThrow({
      where: { locale_slug: { locale: "tr", slug: "gorev-takibi" } },
      include: {
        project: {
          include: {
            metrics: { orderBy: { position: "asc" }, include: { translations: true } },
          },
        },
      },
    });
    const metrics = translation.project.metrics;
    const firstMetric = metrics[0];
    const labelIn = (locale: "tr" | "en") =>
      firstMetric?.translations.find((metricTranslation) => metricTranslation.locale === locale)
        ?.label;

    expect(metrics).toHaveLength(3);
    expect(metrics.every((metric) => metric.translations.length === 2)).toBe(true);
    expect(firstMetric).toMatchObject({ value: 40, format: "percent" });
    expect(labelIn("tr")).toBe("daha az toplantı süresi");
    expect(labelIn("en")).toBe("less time in meetings");
  });

  it("can run twice", async () => {
    await seedDatabase(prisma);
    await seedDatabase(prisma);

    expect(await countRows()).toEqual({
      projects: 4,
      posts: 6,
      projectTranslations: 8,
      postTranslations: 12,
    });
  });

  it("gives every sample item a draft with the same id", async () => {
    await seedDatabase(prisma);

    const projects = await prisma.project.findMany({ include: { draft: true } });
    const posts = await prisma.post.findMany({ include: { draft: true } });
    const drafts = [...projects, ...posts].map((item) => item.draft);

    expect(drafts).toHaveLength(10);
    for (const draft of drafts) {
      expect(draft).toMatchObject({ version: 1, hasUnpublishedChanges: false });
    }
    expect(projects.every((project) => project.draft.id === project.id)).toBe(true);
    expect(projects.every((project) => project.draft.sortOrder === project.sortOrder)).toBe(true);
  });

  it("every project draft passes the draft schema and matches its published copy", async () => {
    await seedDatabase(prisma);

    const projects = await prisma.project.findMany({
      include: { ...projectInclude, draft: true },
    });

    expect(projects).toHaveLength(4);
    for (const { draft, ...published } of projects) {
      const content = projectDraftContentSchema.parse(draft.content);
      expect(content).toEqual(toProjectDraftContent(published));
    }
  });

  it("every post draft passes both schemas and matches its published copy", async () => {
    await seedDatabase(prisma);

    const posts = await prisma.post.findMany({
      include: { translations: true, draft: true },
    });

    expect(posts).toHaveLength(6);
    for (const { draft, ...published } of posts) {
      const content = postDraftContentSchema.parse(draft.content);
      expect(content).toEqual(toPostDraftContent(published));
      // The sample posts are on the site, so they must also pass the publish check.
      expect(postPublishSchema.safeParse(content).success).toBe(true);
    }
  });

  it("stores the post body as Tiptap JSON", async () => {
    await seedDatabase(prisma);

    const translation = await prisma.postTranslation.findUniqueOrThrow({
      where: { locale_slug: { locale: "tr", slug: "monolitten-servislere-gecis" } },
    });

    expect(translation.body).toMatchObject({ type: "doc" });
    expect(translation.body).toHaveProperty("content.0.type");
  });
});
