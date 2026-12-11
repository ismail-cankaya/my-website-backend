import { describe, expect, it } from "vitest";

import { SAMPLE_POSTS } from "../../prisma/seed-data/posts.js";
import { isBlankRichText, isSafeHref, richTextSchema } from "./richText.schema.js";

// A one-paragraph document whose only text carries the given link.
function withLink(href: string) {
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text: "link", marks: [{ type: "link", attrs: { href } }] }],
      },
    ],
  };
}

function paths(value: unknown): string[] {
  const result = richTextSchema.safeParse(value);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
}

describe("richTextSchema", () => {
  it("accepts every block the site can draw", () => {
    for (const post of SAMPLE_POSTS) {
      for (const locale of ["tr", "en"] as const) {
        const body = post.translations[locale].body;
        expect(richTextSchema.safeParse(body).success, `${post.id} ${locale}`).toBe(true);
      }
    }
  });

  it("refuses a level 1 heading", () => {
    const body = {
      type: "doc",
      content: [{ type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "x" }] }],
    };

    expect(richTextSchema.safeParse(body).success).toBe(false);
  });

  it("refuses an unknown block", () => {
    expect(richTextSchema.safeParse({ type: "doc", content: [{ type: "table" }] }).success).toBe(
      false,
    );
  });

  it("refuses links that could run code or leave the site in disguise", () => {
    for (const href of [
      "javascript:alert(1)",
      " javascript:alert(1)",
      "//evil.example",
      "/\\evil.example",
    ]) {
      expect(paths(withLink(href)), href).toEqual(["content.0.content.0.marks.0.attrs.href"]);
    }
  });

  it("accepts Tiptap null attributes", () => {
    const body = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          attrs: { textAlign: null },
          content: [{ type: "text", text: "Hello" }],
        },
        { type: "codeBlock", attrs: { language: null }, content: [{ type: "text", text: "x" }] },
        { type: "codeBlock", attrs: { language: "ts" }, content: [{ type: "text", text: "y" }] },
      ],
    };

    const parsed = richTextSchema.parse(body);

    expect(parsed.content[0]).not.toHaveProperty("attrs");
    expect(parsed.content[1]).not.toHaveProperty("attrs");
    expect(parsed.content[2]).toEqual({
      type: "codeBlock",
      attrs: { language: "ts" },
      content: [{ type: "text", text: "y" }],
    });
  });

  it("gives an empty heading an empty content list", () => {
    const parsed = richTextSchema.parse({
      type: "doc",
      content: [{ type: "heading", attrs: { level: 2 } }],
    });

    expect(parsed.content[0]).toEqual({ type: "heading", attrs: { level: 2 }, content: [] });
  });
});

describe("isSafeHref", () => {
  it("allows web, mail and same-site addresses", () => {
    for (const href of ["https://example.com", "http://example.com", "mailto:a@b.co", "/tr/blog"]) {
      expect(isSafeHref(href), href).toBe(true);
    }
  });
});

describe("isBlankRichText", () => {
  it("sees an empty editor as blank", () => {
    const body = richTextSchema.parse({ type: "doc", content: [{ type: "paragraph" }] });

    expect(isBlankRichText(body)).toBe(true);
  });

  it("sees whitespace-only text as blank", () => {
    const body = richTextSchema.parse({
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "   " }] }],
    });

    expect(isBlankRichText(body)).toBe(true);
  });

  it("sees a picture as content", () => {
    const body = richTextSchema.parse({
      type: "doc",
      content: [{ type: "figure", attrs: { visual: "chart", caption: "" } }],
    });

    expect(isBlankRichText(body)).toBe(false);
  });
});
