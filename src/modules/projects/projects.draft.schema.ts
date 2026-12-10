import { z } from "zod";

import { MetricFormat, MockVisual } from "../../generated/prisma/enums.js";
import { publishedSlugSchema } from "../../shared/slug.js";

// A project's draft is checked twice (Phase 5b):
// - when it is saved: loosely. Text may be empty, the year and picture may be
//   missing, but types and lengths are always right. Half-written work can be saved.
// - when it is published: strictly. Everything must be filled in.
// Both describe the same shape, so the panel always sends the whole form.

// The longest text each field may hold, in characters.
const MAX = {
  slug: 200,
  title: 200,
  category: 100,
  headline: 300,
  summary: 2000,
  platform: 100,
  role: 200,
  longText: 5000,
  technology: 50,
  metricLabel: 100,
} as const;

const MAX_TECHNOLOGIES = 20;
const MAX_METRICS = 6;

// Saving: any text up to the limit, empty included.
function draftText(max: number) {
  return z.string().max(max);
}

// Publishing: trimmed, and not empty ("   " counts as empty).
function requiredText(max: number) {
  return z.string().trim().min(1, "Required").max(max);
}

function translationSchema(text: (max: number) => z.ZodType<string>, slug: z.ZodType<string>) {
  return z.object({
    slug,
    title: text(MAX.title),
    category: text(MAX.category),
    headline: text(MAX.headline),
    summary: text(MAX.summary),
    platform: text(MAX.platform),
    role: text(MAX.role),
    problem: text(MAX.longText),
    solution: text(MAX.longText),
    result: text(MAX.longText),
  });
}

const yearSchema = z.number().int().min(1900).max(2100);
const decimalsSchema = z.number().int().min(0).max(3).nullable();

export const projectDraftContentSchema = z.object({
  year: yearSchema.nullable(),
  technologies: z.array(draftText(MAX.technology)).max(MAX_TECHNOLOGIES),
  isFeatured: z.boolean(),
  visual: z.enum(MockVisual).nullable(),
  translations: z.object({
    tr: translationSchema(draftText, draftText(MAX.slug)),
    en: translationSchema(draftText, draftText(MAX.slug)),
  }),
  // A number is stored once; only its label is written in each language.
  metrics: z
    .array(
      z.object({
        value: z.number().nullable(),
        format: z.enum(MetricFormat),
        decimals: decimalsSchema,
        label: z.object({ tr: draftText(MAX.metricLabel), en: draftText(MAX.metricLabel) }),
      }),
    )
    .max(MAX_METRICS),
});

export const projectPublishSchema = z.object({
  year: yearSchema,
  technologies: z.array(requiredText(MAX.technology)).max(MAX_TECHNOLOGIES),
  isFeatured: z.boolean(),
  visual: z.enum(MockVisual),
  translations: z.object({
    tr: translationSchema(requiredText, publishedSlugSchema),
    en: translationSchema(requiredText, publishedSlugSchema),
  }),
  metrics: z
    .array(
      z.object({
        value: z.number(),
        format: z.enum(MetricFormat),
        decimals: decimalsSchema,
        label: z.object({ tr: requiredText(MAX.metricLabel), en: requiredText(MAX.metricLabel) }),
      }),
    )
    .max(MAX_METRICS),
});

export type ProjectDraftContent = z.output<typeof projectDraftContentSchema>;
export type PublishableProject = z.output<typeof projectPublishSchema>;
