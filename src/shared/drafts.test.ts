import { describe, expect, it } from "vitest";

import { toDraftState, toSlugClashes, type DraftStateRecord } from "./drafts.js";

const UPDATED_AT = new Date("2026-12-10T19:40:00.000Z");

function record(published: DraftStateRecord["published"]): DraftStateRecord {
  return {
    id: "0193a000-0000-7000-8000-000000000001",
    version: 3,
    hasUnpublishedChanges: true,
    updatedAt: UPDATED_AT,
    updatedBy: { id: "0193a000-0000-7000-8000-000000000002", name: "Admin" },
    published,
  };
}

describe("toDraftState", () => {
  it("calls a never published item a draft", () => {
    expect(toDraftState(record(null))).toEqual({
      id: "0193a000-0000-7000-8000-000000000001",
      version: 3,
      status: "draft",
      hasUnpublishedChanges: true,
      publishedAt: null,
      updatedAt: "2026-12-10T19:40:00.000Z",
      updatedBy: { id: "0193a000-0000-7000-8000-000000000002", name: "Admin" },
    });
  });

  it("calls a live item published and gives its date", () => {
    const state = toDraftState(
      record({ status: "PUBLISHED", publishedAt: new Date("2026-12-04T10:00:00Z") }),
    );

    expect(state).toMatchObject({ status: "published", publishedAt: "2026-12-04" });
  });

  it("calls a taken-down item unpublished", () => {
    const state = toDraftState(
      record({ status: "DRAFT", publishedAt: new Date("2026-12-04T10:00:00Z") }),
    );

    expect(state.status).toBe("unpublished");
  });
});

describe("toSlugClashes", () => {
  it("points at this item's field and names the other item's language", () => {
    const slugs = { tr: "ortak", en: "own" };
    const owners = [{ slug: "ortak", locale: "en" as const }];

    expect(toSlugClashes(slugs, owners, "post")).toEqual([
      { path: "translations.tr.slug", message: "Used by another post (en)" },
    ]);
  });

  it("reports both fields when one slug is used in both languages", () => {
    const slugs = { tr: "crm", en: "crm" };
    const owners = [{ slug: "crm", locale: "tr" as const }];

    expect(toSlugClashes(slugs, owners, "project").map((clash) => clash.path)).toEqual([
      "translations.tr.slug",
      "translations.en.slug",
    ]);
  });
});
