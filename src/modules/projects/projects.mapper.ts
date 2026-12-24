import { readContentImage } from "../../shared/image.schema.js";
import type { Locale } from "../../shared/locale.js";
import type { ProjectLinks } from "./projects.draft.schema.js";
import type { ProjectRecord } from "./projects.repository.js";
import type { LocalizedProject, ProjectMetricView } from "./projects.types.js";

type Translated = { locale: Locale };

// The repository only returns projects written in every language, so a missing
// translation here means broken data: it fails loudly (500 + log) instead of
// answering with half a project.
function pickTranslation<Item extends Translated>(
  items: Item[],
  locale: Locale,
  owner: string,
): Item {
  const item = items.find((candidate) => candidate.locale === locale);
  if (!item) throw new Error(`${owner} has no "${locale}" translation`);
  return item;
}

function toMetricView(metric: ProjectRecord["metrics"][number], locale: Locale): ProjectMetricView {
  const { label } = pickTranslation(metric.translations, locale, `Metric ${metric.id}`);
  const view: ProjectMetricView = { value: metric.value, format: metric.format, label };

  // The frontend treats decimals as optional: leave the field out instead of sending null.
  if (metric.decimals !== null) view.decimals = metric.decimals;
  return view;
}

type LinkColumns = Pick<ProjectRecord, "repositoryUrl" | "liveUrl" | "downloadUrl">;

export function toProjectLinks(record: LinkColumns): ProjectLinks {
  return { repository: record.repositoryUrl, live: record.liveUrl, download: record.downloadUrl };
}

/** Turns a database row into the frontend's LocalizedProject, in one language. */
export function toLocalizedProject(record: ProjectRecord, locale: Locale): LocalizedProject {
  const owner = `Project ${record.id}`;
  const translation = pickTranslation(record.translations, locale, owner);

  return {
    id: record.id,
    year: record.year,
    technologies: record.technologies,
    isFeatured: record.isFeatured,
    order: record.sortOrder,
    visual: record.visual,
    image: readContentImage(record.image),
    imageAlt: translation.imageAlt,
    links: toProjectLinks(record),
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
    metrics: record.metrics.map((metric) => toMetricView(metric, locale)),
    slugs: {
      tr: pickTranslation(record.translations, "tr", owner).slug,
      en: pickTranslation(record.translations, "en", owner).slug,
    },
  };
}
