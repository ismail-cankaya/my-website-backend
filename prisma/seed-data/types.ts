import type { MetricFormat, MockVisual } from "../../src/generated/prisma/enums.js";

// The shape of the sample content, copied from the frontend contract
// (my-website-frontend: src/features/projects/types.ts, src/features/posts/types.ts),
// so the content files stay identical to the frontend's. seedDatabase.ts turns
// these into database rows.

export type SeedLocale = "tr" | "en";

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export type ProjectMetric = {
  value: number;
  format?: MetricFormat;
  decimals?: number;
  label: string;
};

export type ProjectTranslation = {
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
  metrics: ProjectMetric[];
};

export type Project = {
  // The frontend's readable id (e.g. "task-tracker"). The database uses its own UUID.
  id: string;
  year: number;
  technologies: string[];
  isFeatured: boolean;
  order: number;
  visual: MockVisual;
  translations: Record<SeedLocale, ProjectTranslation>;
};

// ---------------------------------------------------------------------------
// Post body: Tiptap JSON
// ---------------------------------------------------------------------------

export type TextMark =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "code" }
  | { type: "link"; attrs: { href: string } };

export type TextNode = { type: "text"; text: string; marks?: TextMark[] };

export type ParagraphNode = { type: "paragraph"; content?: TextNode[] };

export type HeadingNode = { type: "heading"; attrs: { level: 2 | 3 }; content: TextNode[] };

export type BlockquoteNode = { type: "blockquote"; content: ParagraphNode[] };

export type CodeBlockNode = {
  type: "codeBlock";
  attrs?: { language?: string };
  content?: TextNode[];
};

export type ListItemNode = { type: "listItem"; content: ParagraphNode[] };

export type BulletListNode = { type: "bulletList"; content: ListItemNode[] };

export type OrderedListNode = { type: "orderedList"; content: ListItemNode[] };

export type CalloutNode = { type: "callout"; content: ParagraphNode[] };

export type FigureNode = { type: "figure"; attrs: { visual: MockVisual; caption: string } };

export type BlockNode =
  | ParagraphNode
  | HeadingNode
  | BlockquoteNode
  | CodeBlockNode
  | BulletListNode
  | OrderedListNode
  | CalloutNode
  | FigureNode;

export type PostBody = { type: "doc"; content: BlockNode[] };

// ---------------------------------------------------------------------------
// Posts
// ---------------------------------------------------------------------------

export type PostTranslation = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  tags: string[];
  body: PostBody;
};

export type Post = {
  id: string;
  type: "blog" | "news";
  // ISO date: "2026-12-04"
  publishedAt: string;
  cover: MockVisual;
  translations: Record<SeedLocale, PostTranslation>;
};
