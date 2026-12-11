import request from "supertest";

import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import type { Agent } from "./signIn.js";

// Shared by the admin project tests (projects.admin / projects.publish).
export const app = createApp();
export const ADMIN = "/api/v1/admin/projects";

type Translation = Record<string, string>;
type Content = {
  year: number | null;
  technologies: string[];
  isFeatured: boolean;
  visual: string | null;
  translations: { tr: Translation; en: Translation };
  metrics: unknown[];
};

function translation(slug: string, title: string): Translation {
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

// A complete project that can be published as it is.
export function completeContent(trSlug = "yeni-proje", enSlug = "new-project"): Content {
  return {
    year: 2026,
    technologies: ["Next.js"],
    isFeatured: false,
    visual: "grid",
    translations: {
      tr: translation(trSlug, "Yeni Proje"),
      en: translation(enSlug, "New Project"),
    },
    metrics: [{ value: 12, format: "number", decimals: null, label: { tr: "ekip", en: "team" } }],
  };
}

// What the panel sends for a new, untouched form.
export function emptyContent(): Content {
  return {
    year: null,
    technologies: [],
    isFeatured: false,
    visual: null,
    translations: { tr: translation("", ""), en: translation("", "") },
    metrics: [],
  };
}

// The seeded project "gorev-takibi" (tr) / "task-tracker" (en).
export async function taskTrackerId(): Promise<string> {
  const row = await prisma.projectTranslation.findFirstOrThrow({ where: { slug: "gorev-takibi" } });
  return row.projectId;
}

// Creates a complete draft and returns its id (version 1).
export async function createComplete(
  agent: Agent,
  trSlug?: string,
  enSlug?: string,
): Promise<string> {
  const response = await agent.post(ADMIN).send({ content: completeContent(trSlug, enSlug) });
  return response.body.data.id as string;
}

export function publish(agent: Agent, id: string, version: number) {
  return agent.post(`${ADMIN}/${id}/publish`).send({ version });
}

export function site(slug: string, locale = "tr") {
  return request(app).get(`/api/v1/projects/${slug}?locale=${locale}`);
}
