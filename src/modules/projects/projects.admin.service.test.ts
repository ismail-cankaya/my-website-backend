import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConflictError, NotFoundError } from "../../shared/errors/index.js";
import {
  findProjectDraft,
  saveProjectDraft,
  type ProjectDraftRecord,
} from "./projectDrafts.repository.js";
import { saveProject } from "./projects.admin.service.js";
import type { ProjectDraftContent } from "./projects.draft.schema.js";

// The service is tested without a database: the repository is replaced by a fake.
vi.mock("./projectDrafts.repository.js", () => ({
  findProjectDraft: vi.fn(),
  saveProjectDraft: vi.fn(),
}));

const findDraftMock = vi.mocked(findProjectDraft);
const saveDraftMock = vi.mocked(saveProjectDraft);

const ID = "0193a000-0000-7000-8000-000000000001";

const EMPTY_TRANSLATION = {
  slug: "",
  title: "",
  category: "",
  headline: "",
  summary: "",
  platform: "",
  role: "",
  problem: "",
  solution: "",
  result: "",
};

const CONTENT: ProjectDraftContent = {
  year: null,
  technologies: [],
  isFeatured: false,
  visual: null,
  translations: { tr: EMPTY_TRANSLATION, en: EMPTY_TRANSLATION },
  metrics: [],
};

const RECORD: ProjectDraftRecord = {
  id: ID,
  content: CONTENT,
  version: 2,
  sortOrder: 1,
  hasUnpublishedChanges: true,
  updatedById: null,
  updatedBy: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  published: null,
};

const INPUT = { id: ID, version: 1, content: CONTENT, userId: "user" };

beforeEach(() => {
  findDraftMock.mockReset();
  saveDraftMock.mockReset();
});

describe("saveProject", () => {
  it("reports an edit conflict when the draft still exists", async () => {
    saveDraftMock.mockResolvedValue(false);
    findDraftMock.mockResolvedValue(RECORD);

    const error = await saveProject(INPUT).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toMatchObject({ code: "EDIT_CONFLICT" });
  });

  it("reports not found when the draft is gone", async () => {
    saveDraftMock.mockResolvedValue(false);
    findDraftMock.mockResolvedValue(null);

    await expect(saveProject(INPUT)).rejects.toBeInstanceOf(NotFoundError);
  });
});
