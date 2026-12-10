import { beforeEach, describe, expect, it, vi } from "vitest";

import { NotFoundError } from "../../shared/errors/index.js";
import { findPublishedPostBySlug, findPublishedPosts } from "./posts.repository.js";
import { getPost, listPosts } from "./posts.service.js";

// The service is tested without a database: the repository is replaced by a fake.
vi.mock("./posts.repository.js", () => ({
  findPublishedPosts: vi.fn(),
  findPublishedPostBySlug: vi.fn(),
}));

const findPostsMock = vi.mocked(findPublishedPosts);
const findBySlugMock = vi.mocked(findPublishedPostBySlug);

beforeEach(() => {
  findPostsMock.mockReset();
  findBySlugMock.mockReset();
});

describe("listPosts", () => {
  it("asks the repository for the right page", async () => {
    findPostsMock.mockResolvedValue({ records: [], total: 30 });

    const result = await listPosts({ locale: "tr", type: "news", page: 3, pageSize: 12 });

    expect(findPostsMock).toHaveBeenCalledWith({ type: "NEWS", skip: 24, take: 12 });
    expect(result).toEqual({ posts: [], meta: { page: 3, pageSize: 12, total: 30 } });
  });

  it("asks for every type when none is given", async () => {
    findPostsMock.mockResolvedValue({ records: [], total: 0 });

    await listPosts({ locale: "tr", page: 1, pageSize: 12 });

    expect(findPostsMock).toHaveBeenCalledWith({ type: undefined, skip: 0, take: 12 });
  });
});

describe("getPost", () => {
  it("throws NotFoundError when no published post has the slug", async () => {
    findBySlugMock.mockResolvedValue(null);

    await expect(getPost({ locale: "tr", slug: "yok" })).rejects.toBeInstanceOf(NotFoundError);
  });
});
