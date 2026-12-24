import { describe, expect, it } from "vitest";

import { toLocalizedProject } from "./projects.mapper.js";
import type { ProjectRecord } from "./projects.repository.js";

const PROJECT_ID = "01900000-0000-7000-8000-000000000001";
const CREATED_AT = new Date("2026-01-01T00:00:00Z");

function translation(locale: "tr" | "en", slug: string, title: string) {
  return {
    id: `${PROJECT_ID}-${locale}`,
    projectId: PROJECT_ID,
    locale,
    slug,
    title,
    category: "Category",
    headline: "Headline",
    summary: "Summary",
    platform: "Web",
    role: "Design and development",
    problem: "Problem",
    solution: "Solution",
    result: "Result",
    imageAlt: "",
  };
}

function metric(position: number, value: number, labels: { tr: string; en: string }) {
  return {
    id: `metric-${position}`,
    projectId: PROJECT_ID,
    position,
    value,
    format: "percent" as const,
    decimals: null as number | null,
    translations: [
      {
        id: `metric-${position}-tr`,
        metricId: `metric-${position}`,
        locale: "tr" as const,
        label: labels.tr,
      },
      {
        id: `metric-${position}-en`,
        metricId: `metric-${position}`,
        locale: "en" as const,
        label: labels.en,
      },
    ],
  };
}

// A project as the repository returns it: both languages, metrics in order.
function buildRecord(): ProjectRecord {
  return {
    id: PROJECT_ID,
    year: 2026,
    technologies: ["Next.js", "PostgreSQL"],
    isFeatured: true,
    sortOrder: 3,
    visual: "dashboard",
    image: null,
    repositoryUrl: "https://github.com/example/app",
    liveUrl: "",
    downloadUrl: "",
    status: "PUBLISHED",
    publishedAt: CREATED_AT,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    translations: [
      translation("tr", "gorev-takibi", "Görev Takibi"),
      translation("en", "task-tracker", "Task Tracker"),
    ],
    metrics: [
      metric(1, 40, { tr: "daha az toplantı süresi", en: "less time in meetings" }),
      { ...metric(2, 99.9, { tr: "veri doğruluğu", en: "data accuracy" }), decimals: 1 },
    ],
  };
}

describe("toLocalizedProject", () => {
  it("picks one language and keeps every slug", () => {
    const project = toLocalizedProject(buildRecord(), "en");

    expect(project.title).toBe("Task Tracker");
    expect(project.slug).toBe("task-tracker");
    expect(project.slugs).toEqual({ tr: "gorev-takibi", en: "task-tracker" });
    expect(project.order).toBe(3);
    expect(project).not.toHaveProperty("sortOrder");
    expect(project).not.toHaveProperty("status");
  });

  it("labels metrics in the requested language", () => {
    const project = toLocalizedProject(buildRecord(), "en");

    expect(project.metrics[0]).toEqual({
      value: 40,
      format: "percent",
      label: "less time in meetings",
    });
    expect(project.metrics[1]).toEqual({
      value: 99.9,
      format: "percent",
      decimals: 1,
      label: "data accuracy",
    });
  });

  it("throws when a translation is missing", () => {
    const record = buildRecord();
    record.translations = record.translations.filter((item) => item.locale === "tr");

    expect(() => toLocalizedProject(record, "en")).toThrow(/en/);
  });
});
