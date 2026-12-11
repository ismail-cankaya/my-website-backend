import { describe, expect, it } from "vitest";

import { projectDraftContentSchema, projectPublishSchema } from "./projects.draft.schema.js";

function translation(slug: string, title = "Title") {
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
  };
}

// A complete project: it can be published as it is.
function completeContent() {
  return {
    year: 2026,
    technologies: ["Next.js"],
    isFeatured: false,
    visual: "dashboard",
    translations: { tr: translation("gorev-takibi"), en: translation("task-tracker") },
    metrics: [{ value: 40, format: "percent", decimals: null, label: { tr: "az", en: "less" } }],
  };
}

// What the panel sends for a new, untouched form.
function emptyContent() {
  return {
    year: null,
    technologies: [],
    isFeatured: false,
    visual: null,
    translations: { tr: translation("", ""), en: translation("", "") },
    metrics: [],
  };
}

function publishErrorPaths(content: unknown): string[] {
  const result = projectPublishSchema.safeParse(content);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
}

describe("projectDraftContentSchema", () => {
  it("accepts a half-written draft", () => {
    expect(projectDraftContentSchema.safeParse(emptyContent()).success).toBe(true);
  });

  it("refuses a 201-character title even in a draft", () => {
    const content = completeContent();
    content.translations.en.title = "a".repeat(201);

    expect(projectDraftContentSchema.safeParse(content).success).toBe(false);
  });

  it("refuses a missing language", () => {
    const { tr } = completeContent().translations;

    expect(
      projectDraftContentSchema.safeParse({ ...completeContent(), translations: { tr } }).success,
    ).toBe(false);
  });
});

describe("projectPublishSchema", () => {
  it("accepts a complete project", () => {
    expect(projectPublishSchema.safeParse(completeContent()).success).toBe(true);
  });

  it("refuses the half-written draft and names what is missing", () => {
    const paths = publishErrorPaths(emptyContent());

    expect(paths).toContain("year");
    expect(paths).toContain("visual");
    expect(paths).toContain("translations.en.title");
    expect(paths).toContain("translations.tr.slug");
  });

  it("treats whitespace as empty", () => {
    const content = completeContent();
    content.translations.en.title = "   ";

    expect(publishErrorPaths(content)).toEqual(["translations.en.title"]);
  });

  it("refuses a slug with Turkish letters", () => {
    const content = completeContent();
    content.translations.tr.slug = "görev";

    expect(publishErrorPaths(content)).toEqual(["translations.tr.slug"]);
  });

  it("refuses a metric without a number or a label", () => {
    const content = {
      ...completeContent(),
      metrics: [{ value: null, format: "number", decimals: null, label: { tr: "", en: "x" } }],
    };

    expect(publishErrorPaths(content)).toEqual(["metrics.0.value", "metrics.0.label.tr"]);
  });
});
