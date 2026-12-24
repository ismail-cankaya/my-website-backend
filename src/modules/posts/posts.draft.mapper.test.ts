import { describe, expect, it } from "vitest";

import { Prisma } from "../../generated/prisma/client.js";
import type { PostDraftRecord } from "./postDrafts.repository.js";
import {
  toAdminPost,
  toAdminPostSummary,
  toPostDraftContent,
  toPostRows,
  type PostRows,
} from "./posts.draft.mapper.js";
import { postPublishSchema, type PostDraftContent } from "./posts.draft.schema.js";
import type { PostRecord } from "./posts.repository.js";

const ID = "0193a000-0000-7000-8000-000000000001";

function translation(slug: string, title: string) {
  return {
    slug,
    title,
    excerpt: "Excerpt",
    author: "Team",
    tags: ["Next.js"],
    imageAlt: "",
    body: {
      type: "doc" as const,
      content: [{ type: "paragraph" as const, content: [{ type: "text" as const, text: title }] }],
    },
  };
}

const CONTENT: PostDraftContent = {
  type: "news",
  cover: "chart",
  image: null,
  translations: {
    tr: translation("yeni-ofis", "Yeni Ofis"),
    en: translation("new-office", "New Office"),
  },
};

// What the database would hand back after writing `rows`.
function toRecord(rows: PostRows): PostRecord {
  return {
    id: ID,
    ...rows.post,
    // The rows say Prisma.DbNull; read back from the database it is null.
    image: null,
    status: "PUBLISHED",
    publishedAt: new Date("2026-12-04T00:00:00Z"),
    createdAt: new Date(),
    updatedAt: new Date(),
    translations: rows.translations.map((row) => ({
      id: `t-${row.locale}`,
      postId: ID,
      ...row,
      imageAlt: row.imageAlt ?? "",
      tags: row.tags as string[],
      body: row.body as PostRecord["translations"][number]["body"],
    })),
  };
}

function draftRecord(overrides: Partial<PostDraftRecord> = {}): PostDraftRecord {
  return {
    id: ID,
    content: CONTENT,
    version: 1,
    hasUnpublishedChanges: true,
    updatedById: null,
    updatedBy: null,
    createdAt: new Date("2026-12-01T00:00:00Z"),
    updatedAt: new Date("2026-12-10T19:40:00.000Z"),
    published: null,
    ...overrides,
  };
}

describe("post draft mapper", () => {
  it("round-trips through the published rows", () => {
    const rows = toPostRows(postPublishSchema.parse(CONTENT));

    expect(rows.post).toEqual({ type: "NEWS", cover: "chart", image: Prisma.DbNull });
    expect(toPostDraftContent(toRecord(rows))).toEqual(CONTENT);
  });

  it("fills a missing language with empty text and an empty body", () => {
    const record = toRecord(toPostRows(postPublishSchema.parse(CONTENT)));
    record.translations = record.translations.filter((row) => row.locale === "tr");

    expect(toPostDraftContent(record).translations.en).toEqual({
      slug: "",
      title: "",
      excerpt: "",
      author: "",
      tags: [],
      body: { type: "doc", content: [] },
      imageAlt: "",
    });
  });

  it("describes the draft for the panel", () => {
    expect(toAdminPost(draftRecord())).toMatchObject({
      id: ID,
      status: "draft",
      publishedAt: null,
      content: CONTENT,
    });
  });

  it("gives the type and both titles in the summary", () => {
    const summary = toAdminPostSummary(draftRecord());

    expect(summary).toMatchObject({ type: "news", titles: { tr: "Yeni Ofis", en: "New Office" } });
    expect(summary).not.toHaveProperty("content");
  });
});
