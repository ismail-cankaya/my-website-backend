import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConflictError, NotFoundError } from "../../shared/errors/index.js";
import {
  findPostDraft,
  savePostDraft,
  writePublishedPost,
  type PostDraftRecord,
} from "./postDrafts.repository.js";
import { publishPost, savePost } from "./posts.admin.service.js";
import type { PostDraftContent } from "./posts.draft.schema.js";
import { findPostSlugOwners } from "./posts.repository.js";

// The service is tested without a database: the repositories are replaced by fakes.
vi.mock("./postDrafts.repository.js", () => ({
  findPostDraft: vi.fn(),
  savePostDraft: vi.fn(),
  writePublishedPost: vi.fn(),
}));
vi.mock("./posts.repository.js", () => ({
  findPostSlugOwners: vi.fn(),
}));

const findDraftMock = vi.mocked(findPostDraft);
const saveDraftMock = vi.mocked(savePostDraft);
const writePublishedMock = vi.mocked(writePublishedPost);
const findSlugOwnersMock = vi.mocked(findPostSlugOwners);

const ID = "0193a000-0000-7000-8000-000000000001";

function translation(slug: string) {
  return {
    slug,
    title: "Title",
    excerpt: "Excerpt",
    author: "Team",
    tags: [],
    imageAlt: "",
    body: {
      type: "doc" as const,
      content: [{ type: "paragraph" as const, content: [{ type: "text" as const, text: "Hi" }] }],
    },
  };
}

// A post that passes the publish check.
const CONTENT: PostDraftContent = {
  type: "blog",
  cover: "code",
  image: null,
  translations: { tr: translation("x"), en: translation("y") },
};

const RECORD: PostDraftRecord = {
  id: ID,
  content: CONTENT,
  version: 1,
  hasUnpublishedChanges: true,
  updatedById: null,
  updatedBy: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  published: null,
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("savePost", () => {
  const input = { id: ID, version: 1, content: CONTENT, userId: "user" };

  it("reports an edit conflict when the draft still exists", async () => {
    saveDraftMock.mockResolvedValue(false);
    findDraftMock.mockResolvedValue(RECORD);

    await expect(savePost(input)).rejects.toMatchObject({ code: "EDIT_CONFLICT" });
  });

  it("reports not found when the draft is gone", async () => {
    saveDraftMock.mockResolvedValue(false);
    findDraftMock.mockResolvedValue(null);

    await expect(savePost(input)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("publishPost", () => {
  it("names the language whose slug another post uses", async () => {
    findDraftMock.mockResolvedValue(RECORD);
    findSlugOwnersMock.mockResolvedValue([{ slug: "x", locale: "en" }]);

    const error = await publishPost({ id: ID, version: 1 }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toMatchObject({
      code: "SLUG_TAKEN",
      details: [{ path: "translations.tr.slug", message: "Used by another post (en)" }],
    });
    expect(writePublishedMock).not.toHaveBeenCalled();
  });

  it("turns a database slug clash into SLUG_TAKEN", async () => {
    findDraftMock.mockResolvedValue(RECORD);
    findSlugOwnersMock.mockResolvedValue([]);
    writePublishedMock.mockResolvedValue("slug-taken");

    await expect(publishPost({ id: ID, version: 1 })).rejects.toMatchObject({
      code: "SLUG_TAKEN",
    });
  });
});
