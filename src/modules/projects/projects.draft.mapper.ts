import { Prisma, type MockVisual } from "../../generated/prisma/client.js";
import { toDraftState } from "../../shared/drafts.js";
import { readContentImage, type ContentImage } from "../../shared/image.schema.js";
import { LOCALES, type Locale } from "../../shared/locale.js";
import type { ProjectDraftRecord } from "./projectDrafts.repository.js";
import type { AdminProject, AdminProjectSummary } from "./projects.admin.types.js";
import {
  projectDraftContentSchema,
  type ProjectDraftContent,
  type PublishableProject,
} from "./projects.draft.schema.js";
import { toProjectLinks } from "./projects.mapper.js";
import type { ProjectRecord } from "./projects.repository.js";

// The published rows of one project, ready for Prisma: the project's own
// columns, one translation row per language, and the metrics in order.
export type ProjectRows = {
  project: {
    year: number;
    technologies: string[];
    isFeatured: boolean;
    visual: MockVisual;
    image: ContentImage | typeof Prisma.DbNull;
    repositoryUrl: string;
    liveUrl: string;
    downloadUrl: string;
  };
  translations: Prisma.ProjectTranslationCreateManyProjectInput[];
  metrics: Prisma.ProjectMetricCreateWithoutProjectInput[];
};

type TranslationText = ProjectDraftContent["translations"][Locale];

const EMPTY_TRANSLATION: TranslationText = {
  slug: "",
  title: "",
  category: "",
  headline: "",
  summary: "",
  platform: "",
  role: "",
  problem: "",
  solution: "",
  result: "",
  imageAlt: "",
};

/** Draft → published rows. Only a draft that passed the publish check gets here. */
export function toProjectRows(content: PublishableProject): ProjectRows {
  return {
    project: {
      year: content.year,
      technologies: content.technologies,
      isFeatured: content.isFeatured,
      // A project with a picture may have no drawing: any drawing will do as its stand-in.
      visual: content.visual ?? "dashboard",
      image: content.image ?? Prisma.DbNull,
      repositoryUrl: content.links.repository,
      liveUrl: content.links.live,
      downloadUrl: content.links.download,
    },
    translations: LOCALES.map((locale) => ({ locale, ...content.translations[locale] })),
    metrics: content.metrics.map((metric, index) => ({
      position: index + 1,
      value: metric.value,
      format: metric.format,
      decimals: metric.decimals,
      translations: {
        create: LOCALES.map((locale) => ({ locale, label: metric.label[locale] })),
      },
    })),
  };
}

function toTranslationText(record: ProjectRecord, locale: Locale): TranslationText {
  const row = record.translations.find((translation) => translation.locale === locale);
  if (!row) return EMPTY_TRANSLATION;

  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    headline: row.headline,
    summary: row.summary,
    platform: row.platform,
    role: row.role,
    problem: row.problem,
    solution: row.solution,
    result: row.result,
    imageAlt: row.imageAlt,
  };
}

function labelIn(metric: ProjectRecord["metrics"][number], locale: Locale): string {
  return metric.translations.find((translation) => translation.locale === locale)?.label ?? "";
}

/**
 * Published rows → draft ("discard changes" brings the draft back to what is
 * on the site). A language missing from the rows becomes empty text: the
 * draft can still be opened and completed.
 */
export function toProjectDraftContent(record: ProjectRecord): ProjectDraftContent {
  return {
    year: record.year,
    technologies: record.technologies,
    isFeatured: record.isFeatured,
    visual: record.visual,
    image: readContentImage(record.image),
    links: toProjectLinks(record),
    translations: { tr: toTranslationText(record, "tr"), en: toTranslationText(record, "en") },
    metrics: record.metrics.map((metric) => ({
      value: metric.value,
      format: metric.format,
      decimals: metric.decimals,
      label: { tr: labelIn(metric, "tr"), en: labelIn(metric, "en") },
    })),
  };
}

/**
 * A draft as read from the database. The column is plain JSON to the database,
 * so its shape is checked here; a broken draft is a bug, not a bad request
 * (it throws → 500 + log).
 */
export function readProjectDraftContent(content: unknown): ProjectDraftContent {
  return projectDraftContentSchema.parse(content);
}

export function toAdminProject(record: ProjectDraftRecord): AdminProject {
  return {
    ...toDraftState(record),
    sortOrder: record.sortOrder,
    content: readProjectDraftContent(record.content),
  };
}

export function toAdminProjectSummary(record: ProjectDraftRecord): AdminProjectSummary {
  const { translations } = readProjectDraftContent(record.content);

  return {
    ...toDraftState(record),
    sortOrder: record.sortOrder,
    titles: { tr: translations.tr.title, en: translations.en.title },
  };
}
