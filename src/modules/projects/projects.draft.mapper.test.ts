import { describe, expect, it } from "vitest";

import type { ProjectDraftRecord } from "./projectDrafts.repository.js";
import {
  toAdminProject,
  toAdminProjectSummary,
  toProjectDraftContent,
  toProjectRows,
  type ProjectRows,
} from "./projects.draft.mapper.js";
import { projectPublishSchema, type ProjectDraftContent } from "./projects.draft.schema.js";
import type { ProjectRecord } from "./projects.repository.js";

const ID = "0193a000-0000-7000-8000-000000000001";

function translation(slug: string, title: string) {
  return {
    slug,
    title,
    category: "Web application",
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

const CONTENT: ProjectDraftContent = {
  year: 2026,
  technologies: ["Next.js", "PostgreSQL"],
  isFeatured: true,
  visual: "dashboard",
  image: null,
  links: { repository: "", live: "", download: "" },
  translations: {
    tr: translation("gorev-takibi", "Görev Takibi"),
    en: translation("task-tracker", "Task Tracker"),
  },
  metrics: [
    { value: 40, format: "percent", decimals: null, label: { tr: "daha az", en: "less" } },
    { value: 1.5, format: "multiplier", decimals: 1, label: { tr: "daha hızlı", en: "faster" } },
  ],
};

// What the database would hand back after writing `rows`: the shape the
// repository loads (translations, metrics in order with their labels).
function toRecord(rows: ProjectRows): ProjectRecord {
  return {
    id: ID,
    ...rows.project,
    // The rows say Prisma.DbNull; read back from the database it is null.
    image: null,
    sortOrder: 1,
    status: "PUBLISHED",
    publishedAt: new Date("2026-12-04T00:00:00Z"),
    createdAt: new Date(),
    updatedAt: new Date(),
    translations: rows.translations.map((row) => ({
      id: `t-${row.locale}`,
      projectId: ID,
      ...row,
      imageAlt: row.imageAlt ?? "",
    })),
    metrics: rows.metrics.map((metric, index) => ({
      id: `m-${index}`,
      projectId: ID,
      position: metric.position,
      value: metric.value,
      format: metric.format ?? "number",
      decimals: metric.decimals ?? null,
      translations: (
        metric.translations?.create as Array<{ locale: "tr" | "en"; label: string }>
      ).map((label) => ({ id: `ml-${index}-${label.locale}`, metricId: `m-${index}`, ...label })),
    })),
  };
}

function draftRecord(overrides: Partial<ProjectDraftRecord> = {}): ProjectDraftRecord {
  return {
    id: ID,
    content: CONTENT,
    version: 2,
    sortOrder: 3,
    hasUnpublishedChanges: true,
    updatedById: null,
    updatedBy: null,
    createdAt: new Date("2026-12-01T00:00:00Z"),
    updatedAt: new Date("2026-12-10T19:40:00.000Z"),
    published: { status: "DRAFT", publishedAt: new Date("2026-12-04T10:00:00Z") },
    ...overrides,
  };
}

describe("project draft mapper", () => {
  it("round-trips through the published rows", () => {
    const rows = toProjectRows(projectPublishSchema.parse(CONTENT));

    expect(toProjectDraftContent(toRecord(rows))).toEqual(CONTENT);
  });

  it("numbers metrics from 1 and labels both languages", () => {
    const rows = toProjectRows(projectPublishSchema.parse(CONTENT));

    expect(rows.metrics.map((metric) => metric.position)).toEqual([1, 2]);
    expect(rows.metrics[0]?.translations).toEqual({
      create: [
        { locale: "tr", label: "daha az" },
        { locale: "en", label: "less" },
      ],
    });
    expect(rows.translations.map((row) => row.locale)).toEqual(["tr", "en"]);
  });

  it("fills a missing language with empty text when reading published rows", () => {
    const record = toRecord(toProjectRows(projectPublishSchema.parse(CONTENT)));
    record.translations = record.translations.filter((row) => row.locale === "tr");

    expect(toProjectDraftContent(record).translations.en.title).toBe("");
  });

  it("describes the draft for the panel", () => {
    expect(toAdminProject(draftRecord())).toEqual({
      id: ID,
      version: 2,
      sortOrder: 3,
      status: "unpublished",
      hasUnpublishedChanges: true,
      publishedAt: "2026-12-04",
      updatedAt: "2026-12-10T19:40:00.000Z",
      updatedBy: null,
      content: CONTENT,
    });
  });

  it("lists both titles in the summary", () => {
    const summary = toAdminProjectSummary(draftRecord({ published: null }));

    expect(summary).toMatchObject({
      status: "draft",
      titles: { tr: "Görev Takibi", en: "Task Tracker" },
    });
    expect(summary).not.toHaveProperty("content");
  });

  it("fails loudly on a broken draft in the database", () => {
    expect(() => toAdminProject(draftRecord({ content: { year: "soon" } }))).toThrow();
  });
});
