import type { MockVisual } from "../../src/generated/prisma/enums.js";

import type {
  BlockquoteNode,
  BulletListNode,
  CalloutNode,
  CodeBlockNode,
  FigureNode,
  HeadingNode,
  ListItemNode,
  OrderedListNode,
  ParagraphNode,
  PostBody,
  TextNode,
} from "./types.js";

// Small functions that build Tiptap JSON, so the sample posts stay short and readable.
// A copy of the frontend's posts/mock-data/builders.ts. From Phase 6 bodies come from the admin editor.

type Inline = string | TextNode;

function toTextNode(part: Inline): TextNode {
  return typeof part === "string" ? { type: "text", text: part } : part;
}

export function link(text: string, href: string): TextNode {
  return { type: "text", text, marks: [{ type: "link", attrs: { href } }] };
}

export function inlineCode(text: string): TextNode {
  return { type: "text", text, marks: [{ type: "code" }] };
}

export function bold(text: string): TextNode {
  return { type: "text", text, marks: [{ type: "bold" }] };
}

export function italic(text: string): TextNode {
  return { type: "text", text, marks: [{ type: "italic" }] };
}

export function paragraph(...parts: Inline[]): ParagraphNode {
  return { type: "paragraph", content: parts.map(toTextNode) };
}

export function heading(text: string, level: 2 | 3 = 2): HeadingNode {
  return { type: "heading", attrs: { level }, content: [toTextNode(text)] };
}

export function quote(text: string): BlockquoteNode {
  return { type: "blockquote", content: [paragraph(text)] };
}

export function codeBlock(code: string, language = "ts"): CodeBlockNode {
  return { type: "codeBlock", attrs: { language }, content: [toTextNode(code)] };
}

function listItem(text: string): ListItemNode {
  return { type: "listItem", content: [paragraph(text)] };
}

export function bulletList(...items: string[]): BulletListNode {
  return { type: "bulletList", content: items.map(listItem) };
}

export function orderedList(...items: string[]): OrderedListNode {
  return { type: "orderedList", content: items.map(listItem) };
}

export function callout(...parts: Inline[]): CalloutNode {
  return { type: "callout", content: [paragraph(...parts)] };
}

export function figure(visual: MockVisual, caption: string): FigureNode {
  return { type: "figure", attrs: { visual, caption } };
}

export function doc(...content: PostBody["content"]): PostBody {
  return { type: "doc", content };
}
