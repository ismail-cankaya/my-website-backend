import { beforeEach, describe, expect, it, vi } from "vitest";

import { NotFoundError } from "../../shared/errors/index.js";
import { findPublishedProjectBySlug } from "./projects.repository.js";
import { getProject } from "./projects.service.js";

// The service is tested without a database: the repository is replaced by a fake.
vi.mock("./projects.repository.js", () => ({
  findPublishedProjects: vi.fn(),
  findPublishedProjectBySlug: vi.fn(),
}));

const findBySlugMock = vi.mocked(findPublishedProjectBySlug);

beforeEach(() => {
  findBySlugMock.mockReset();
});

describe("getProject", () => {
  it("throws NotFoundError when no published project has the slug", async () => {
    findBySlugMock.mockResolvedValue(null);

    await expect(getProject({ locale: "tr", slug: "yok" })).rejects.toBeInstanceOf(NotFoundError);
    expect(findBySlugMock).toHaveBeenCalledWith("yok");
  });
});
