import type { MockVisual } from "../../generated/prisma/client.js";
import type { ContentImage } from "../../shared/image.schema.js";
import type { Locale } from "../../shared/locale.js";

// The shapes the API answers with. They match the frontend's contract
// (my-website-frontend/src/features/posts/types.ts), so Phase 7 only swaps the data source.

// The frontend names post types in lower case; the database uses BLOG and NEWS.
export type PostTypeName = "blog" | "news";

// A post in a list: everything but the body (lists never show it).
export type PostSummary = {
  id: string;
  type: PostTypeName;
  // A plain date: "2026-12-04".
  publishedAt: string;
  cover: MockVisual;
  // Shown instead of the drawing. The files: /api/v1/media/<id>.webp and <id>-800.webp.
  image: ContentImage | null;
  imageAlt: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  tags: string[];
  slugs: Record<Locale, string>;
};

// A single post: the summary plus its body, a Tiptap JSON document. The API
// passes the body on as stored; it is checked when it is written (Phase 5b).
export type LocalizedPost = PostSummary & { body: unknown };

// Where a page of a list sits: page 2 of 12 posts each, out of 40.
export type PageMeta = {
  page: number;
  pageSize: number;
  total: number;
};
