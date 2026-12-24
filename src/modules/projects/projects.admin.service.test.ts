import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConflictError, NotFoundError, ValidationError } from "../../shared/errors/index.js";
import {
  findProjectDraft,
  findProjectDrafts,
  reorderProjectDrafts,
  saveProjectDraft,
  writePublishedProject,
  type ProjectDraftRecord,
} from "./projectDrafts.repository.js";
import { publishProject, reorderProjects, saveProject } from "./projects.admin.service.js";
import type { ProjectDraftContent } from "./projects.draft.schema.js";
import { findSlugOwners } from "./projects.repository.js";

// The service is tested without a database: the repositories are replaced by fakes.
vi.mock("./projectDrafts.repository.js", () => ({
  findProjectDraft: vi.fn(),
  findProjectDrafts: vi.fn(),
  saveProjectDraft: vi.fn(),
  reorderProjectDrafts: vi.fn(),
  writePublishedProject: vi.fn(),
}));
vi.mock("./projects.repository.js", () => ({
  findSlugOwners: vi.fn(),
}));

const findDraftMock = vi.mocked(findProjectDraft);
const findDraftsMock = vi.mocked(findProjectDrafts);
const saveDraftMock = vi.mocked(saveProjectDraft);
const reorderMock = vi.mocked(reorderProjectDrafts);
const writePublishedMock = vi.mocked(writePublishedProject);
const findSlugOwnersMock = vi.mocked(findSlugOwners);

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
  imageAlt: "",
};

const CONTENT: ProjectDraftContent = {
  year: null,
  technologies: [],
  isFeatured: false,
  visual: null,
  image: null,
  links: { repository: "", live: "", download: "" },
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

// A project that passes the publish check.
function completeContent(): ProjectDraftContent {
  const text = (slug: string) => ({
    ...EMPTY_TRANSLATION,
    slug,
    title: "Title",
    category: "Category",
    headline: "Headline",
    summary: "Summary",
    platform: "Web",
    role: "Role",
    problem: "Problem",
    solution: "Solution",
    result: "Result",
    imageAlt: "",
  });
  return { ...CONTENT, year: 2026, visual: "grid", translations: { tr: text("x"), en: text("y") } };
}

beforeEach(() => {
  vi.resetAllMocks();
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

describe("publishProject", () => {
  it("names the language whose slug another project uses", async () => {
    findDraftMock.mockResolvedValue({ ...RECORD, version: 1, content: completeContent() });
    findSlugOwnersMock.mockResolvedValue([{ slug: "y", locale: "tr" }]);

    const error = await publishProject({ id: ID, version: 1 }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toMatchObject({
      code: "SLUG_TAKEN",
      details: [{ path: "translations.en.slug", message: "Used by another project (tr)" }],
    });
    expect(writePublishedMock).not.toHaveBeenCalled();
  });

  it("checks the version before the content", async () => {
    findDraftMock.mockResolvedValue({ ...RECORD, version: 3 });

    const error = await publishProject({ id: ID, version: 2 }).catch((caught: unknown) => caught);

    expect(error).toMatchObject({ code: "EDIT_CONFLICT" });
  });
});

describe("reorderProjects", () => {
  it("refuses a list with a repeated id", async () => {
    const other = "0193a000-0000-7000-8000-000000000002";
    findDraftsMock.mockResolvedValue([RECORD, { ...RECORD, id: other }]);

    await expect(reorderProjects([ID, ID])).rejects.toBeInstanceOf(ValidationError);
    expect(reorderMock).not.toHaveBeenCalled();
  });
});
