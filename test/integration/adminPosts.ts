import request from "supertest";

import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import type { Agent } from "./signIn.js";

// Shared by the admin post tests (posts.admin / posts.publish).
export const app = createApp();
export const ADMIN = "/api/v1/admin/posts";

export type Body = { type: "doc"; content: unknown[] };
type Translation = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  tags: string[];
  body: Body;
};
type Content = {
  type: "blog" | "news";
  cover: string | null;
  translations: { tr: Translation; en: Translation };
};

export function paragraphs(texts: string[]): Body {
  return {
    type: "doc",
    content: texts.map((text) => ({ type: "paragraph", content: [{ type: "text", text }] })),
  };
}

function translation(slug: string, title: string): Translation {
  return {
    slug,
    title,
    excerpt: "Excerpt",
    author: "Team",
    tags: ["Next.js"],
    body: paragraphs([title]),
  };
}

// A complete post that can be published as it is.
export function completeContent(trSlug = "yeni-yazi", enSlug = "new-post"): Content {
  return {
    type: "blog",
    cover: "code",
    translations: {
      tr: translation(trSlug, "Yeni Yazı"),
      en: translation(enSlug, "New Post"),
    },
  };
}

// What the panel sends for a new, untouched "new news" form.
export function emptyContent(): Content {
  const empty = { ...translation("", ""), tags: [], body: { type: "doc" as const, content: [] } };
  return { type: "news", cover: null, translations: { tr: empty, en: empty } };
}

// The seeded blog post "monolitten-servislere-gecis" (tr) / "from-monolith-to-modules" (en).
export async function monolithId(): Promise<string> {
  const row = await prisma.postTranslation.findFirstOrThrow({
    where: { slug: "monolitten-servislere-gecis" },
  });
  return row.postId;
}

export async function create(agent: Agent, content: Content = completeContent()): Promise<string> {
  const response = await agent.post(ADMIN).send({ content });
  return response.body.data.id as string;
}

export function publish(agent: Agent, id: string, version: number) {
  return agent.post(`${ADMIN}/${id}/publish`).send({ version });
}

export function site(slug: string, locale = "tr") {
  return request(app).get(`/api/v1/posts/${slug}?locale=${locale}`);
}
