import type { Prisma, PrismaClient } from "../../src/generated/prisma/client.js";
import { SAMPLE_POSTS } from "./posts.js";
import { SAMPLE_PROJECTS } from "./projects.js";
import type { Post, Project, ProjectTranslation, SeedLocale } from "./types.js";

export type SeedSummary = { projects: number; posts: number };

const LOCALES: SeedLocale[] = ["tr", "en"];

const POST_TYPES = { blog: "BLOG", news: "NEWS" } as const;

// Every text field of a translation, without `metrics`: metrics are not a
// column (they get their own tables) and drafts keep them apart too.
function toTranslationText(translation: ProjectTranslation): Omit<ProjectTranslation, "metrics"> {
  return {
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

function toProjectTranslationRow(
  locale: SeedLocale,
  translation: ProjectTranslation,
): Prisma.ProjectTranslationCreateWithoutProjectInput {
  return { locale, ...toTranslationText(translation) };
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

// The admin's draft of a sample project: the same content, in the draft shape
// (src/modules/projects/projects.draft.schema.ts). A metric's label is kept per language.
function toProjectDraftContent(project: Project): Prisma.InputJsonObject {
  const { tr, en } = project.translations;

  return {
    year: project.year,
    technologies: project.technologies,
    isFeatured: project.isFeatured,
    visual: project.visual,
    translations: { tr: toTranslationText(tr), en: toTranslationText(en) },
    metrics: tr.metrics.map((metric, index) => ({
      value: metric.value,
      format: metric.format ?? "number",
      decimals: metric.decimals ?? null,
      label: { tr: metric.label, en: en.metrics[index]?.label ?? metric.label },
    })),
  };
}

// The sample content is already published: the draft matches it, nothing is pending.
function toDraftData(content: Prisma.InputJsonObject) {
  return { content, version: 1, hasUnpublishedChanges: false };
}

function toProjectData(project: Project): Prisma.ProjectCreateInput {
  return {
    draft: {
      create: { ...toDraftData(toProjectDraftContent(project)), sortOrder: project.order },
    },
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

// The admin's draft of a sample post (src/modules/posts/posts.draft.schema.ts).
function toPostDraftContent(post: Post): Prisma.InputJsonObject {
  return {
    type: post.type,
    cover: post.cover,
    translations: { tr: post.translations.tr, en: post.translations.en },
  };
}

function toPostData(post: Post): Prisma.PostCreateInput {
  return {
    draft: { create: toDraftData(toPostDraftContent(post)) },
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
      // Deleting a draft also deletes its published copy, translations and
      // metrics (ON DELETE CASCADE).
      await transaction.projectDraft.deleteMany();
      await transaction.postDraft.deleteMany();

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
