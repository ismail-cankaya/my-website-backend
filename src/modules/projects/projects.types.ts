import type { MetricFormat, MockVisual } from "../../generated/prisma/client.js";
import type { ContentImage } from "../../shared/image.schema.js";
import type { Locale } from "../../shared/locale.js";
import type { ProjectLinks } from "./projects.draft.schema.js";

// The shapes the API answers with. They match the frontend's contract
// (my-website-frontend/src/features/projects/types.ts), so Phase 7 only swaps the data source.

// A number in the "results" part of a project: { value: 40, format: "percent", label: "…" }.
export type ProjectMetricView = {
  value: number;
  format: MetricFormat;
  // Only present when the number is shown with decimals (99.9).
  decimals?: number;
  label: string;
};

// A project in one language, plus its address in every language (language switch).
export type LocalizedProject = {
  id: string;
  year: number;
  technologies: string[];
  isFeatured: boolean;
  // Lower number = shown first.
  order: number;
  visual: MockVisual;
  // Shown instead of the drawing. The files: /api/v1/media/<id>.webp and <id>-800.webp.
  image: ContentImage | null;
  imageAlt: string;
  // Full https addresses; empty when there is none.
  links: ProjectLinks;
  slug: string;
  title: string;
  category: string;
  headline: string;
  summary: string;
  platform: string;
  role: string;
  problem: string;
  solution: string;
  result: string;
  metrics: ProjectMetricView[];
  slugs: Record<Locale, string>;
};
