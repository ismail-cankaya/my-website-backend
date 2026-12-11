import { describe, expect, it } from "vitest";

import { postDraftContentSchema, postPublishSchema } from "./posts.draft.schema.js";

function body(text: string) {
  return { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] };
}

const EMPTY_BODY = { type: "doc", content: [{ type: "paragraph" }] };

function translation(slug: string, bodyValue: unknown = body("Hello")) {
  return {
    slug,
    title: "Title",
    excerpt: "Excerpt",
    author: "Team",
    tags: ["Next.js"],
    body: bodyValue,
  };
}

// A complete post: it can be published as it is.
function completeContent() {
  return {
    type: "blog",
    cover: "code",
    translations: { tr: translation("yeni-yazi"), en: translation("new-post") },
  };
}

function publishErrorPaths(content: unknown): string[] {
  const result = postPublishSchema.safeParse(content);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
}

describe("postDraftContentSchema", () => {
  it("accepts a half-written draft", () => {
    const draft = {
      type: "news",
      cover: null,
      translations: {
        tr: { slug: "", title: "", excerpt: "", author: "", tags: [], body: EMPTY_BODY },
        en: { slug: "", title: "", excerpt: "", author: "", tags: [], body: EMPTY_BODY },
      },
    };

    expect(postDraftContentSchema.safeParse(draft).success).toBe(true);
  });

  it("refuses a javascript: link even in a draft", () => {
    const content = completeContent();
    content.translations.tr.body = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "x",
              marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
            },
          ],
        },
      ],
    };

    expect(postDraftContentSchema.safeParse(content).success).toBe(false);
  });

  it("refuses an unknown post type", () => {
    expect(postDraftContentSchema.safeParse({ ...completeContent(), type: "event" }).success).toBe(
      false,
    );
  });
});

describe("postPublishSchema", () => {
  it("accepts a complete post", () => {
    expect(postPublishSchema.safeParse(completeContent()).success).toBe(true);
  });

  it("refuses an empty body", () => {
    const content = completeContent();
    content.translations.en.body = EMPTY_BODY;

    expect(publishErrorPaths(content)).toEqual(["translations.en.body"]);
  });

  it("refuses a missing cover and empty texts", () => {
    const content = { ...completeContent(), cover: null };
    content.translations.tr.title = "  ";

    expect(publishErrorPaths(content)).toEqual(["cover", "translations.tr.title"]);
  });
});
