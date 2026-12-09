import type { Prisma, PrismaClient } from "../../src/generated/prisma/client.js";
import { SAMPLE_POSTS } from "./posts.js";
import { SAMPLE_PROJECTS } from "./projects.js";
import type { Post, Project, ProjectTranslation, SeedLocale } from "./types.js";

export type SeedSummary = { projects: number; posts: number };

const LOCALES: SeedLocale[] = ["tr", "en"];

const POST_TYPES = { blog: "BLOG", news: "NEWS" } as const;

// Every field except `metrics`: metrics are not a column, they get their own tables.
function toProjectTranslationRow(
  locale: SeedLocale,
  translation: ProjectTranslation,
): Prisma.ProjectTranslationCreateWithoutProjectInput {
  return {
    locale,
    slug: translation.slug,
    title: translation.title,
    category: translation.category,
    headline: translation.headline,
    summary: translation.summary,
    platform: translation.platform,
    role: translation.role,
    problem: translation.problem,
    solution: translation.solution,
    result: translation.result,
  };
}

// Decision 1 → A: the number comes from one language (tr), every label from its own.
function toMetricRows(project: Project): Prisma.ProjectMetricCreateWithoutProjectInput[] {
  const { tr, en } = project.translations;

  if (tr.metrics.length !== en.metrics.length) {
    throw new Error(`Project ${project.id}: tr and en list a different number of metrics`);
  }

  return tr.metrics.map((metric, index) => ({
    position: index + 1,
    value: metric.value,
    format: metric.format,
    decimals: metric.decimals,
    translations: {
      create: [
        { locale: "tr", label: metric.label },
        { locale: "en", label: en.metrics[index]?.label ?? metric.label },
      ],
    },
  }));
}

function toProjectData(project: Project): Prisma.ProjectCreateInput {
  return {
    year: project.year,
    technologies: project.technologies,
    isFeatured: project.isFeatured,
    sortOrder: project.order,
    visual: project.visual,
    status: "PUBLISHED",
    // Projects only know their year: 1 January of that year.
    publishedAt: new Date(Date.UTC(project.year, 0, 1)),
    translations: {
      create: LOCALES.map((locale) =>
        toProjectTranslationRow(locale, project.translations[locale]),
      ),
    },
    metrics: { create: toMetricRows(project) },
  };
}

function toPostData(post: Post): Prisma.PostCreateInput {
  return {
    type: POST_TYPES[post.type],
    cover: post.cover,
    status: "PUBLISHED",
    publishedAt: new Date(post.publishedAt),
    translations: {
      create: LOCALES.map((locale) => ({ locale, ...post.translations[locale] })),
    },
  };
}

/**
 * Fills the database with the site's sample content. Idempotent: it first
 * deletes all content, so running it twice gives the same result. Everything
 * happens in one transaction: if one row fails, nothing changes.
 */
export async function seedDatabase(client: PrismaClient): Promise<SeedSummary> {
  return client.$transaction(
    async (transaction) => {
      // ON DELETE CASCADE also removes translations and metrics.
      await transaction.project.deleteMany();
      await transaction.post.deleteMany();

      for (const project of SAMPLE_PROJECTS) {
        await transaction.project.create({ data: toProjectData(project) });
      }
      for (const post of SAMPLE_POSTS) {
        await transaction.post.create({ data: toPostData(post) });
      }

      return {
        projects: await transaction.project.count(),
        posts: await transaction.post.count(),
      };
    },
    { timeout: 30_000 },
  );
}
