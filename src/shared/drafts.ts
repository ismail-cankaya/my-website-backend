import { z } from "zod";

import type { ContentStatus } from "../generated/prisma/enums.js";
import { toIsoDate } from "./date.js";
import type { ErrorDetail } from "./errors/index.js";
import { LOCALES, type Locale } from "./locale.js";

// What the admin panel shows for any draft, project or post (Phase 5b).
// draft: never published · published: on the site · unpublished: taken down.
export type DraftStatus = "draft" | "published" | "unpublished";

export type DraftState = {
  id: string;
  version: number;
  status: DraftStatus;
  hasUnpublishedChanges: boolean;
  // "2026-12-04", or null if it has never been published.
  publishedAt: string | null;
  updatedAt: string;
  updatedBy: { id: string; name: string } | null;
};

// The columns of a draft row these functions read, with its published copy.
export type DraftStateRecord = {
  id: string;
  version: number;
  hasUnpublishedChanges: boolean;
  updatedAt: Date;
  updatedBy: { id: string; name: string } | null;
  published: { status: ContentStatus; publishedAt: Date | null } | null;
};

// POST …/publish sends the version the admin is looking at: an older one is refused.
export const publishBodySchema = z.object({
  version: z.number().int().min(1),
});

export function toDraftStatus(published: DraftStateRecord["published"]): DraftStatus {
  if (!published) return "draft";
  return published.status === "PUBLISHED" ? "published" : "unpublished";
}

export function toDraftState(record: DraftStateRecord): DraftState {
  const publishedAt = record.published?.publishedAt;

  return {
    id: record.id,
    version: record.version,
    status: toDraftStatus(record.published),
    hasUnpublishedChanges: record.hasUnpublishedChanges,
    publishedAt: publishedAt ? toIsoDate(publishedAt) : null,
    updatedAt: record.updatedAt.toISOString(),
    updatedBy: record.updatedBy ? { id: record.updatedBy.id, name: record.updatedBy.name } : null,
  };
}

/**
 * A slug belongs to one item, in any language (the site finds an item from
 * another language's slug when the language is switched). For every slug of
 * this item another item already uses, the detail points at *this* item's
 * field and names the language the other item uses it in.
 */
export function toSlugClashes(
  slugs: Record<Locale, string>,
  owners: Array<{ slug: string; locale: Locale }>,
  noun: "project" | "post",
): ErrorDetail[] {
  return LOCALES.flatMap((locale) =>
    owners
      .filter((owner) => owner.slug === slugs[locale])
      .map((owner) => ({
        path: `translations.${locale}.slug`,
        message: `Used by another ${noun} (${owner.locale})`,
      })),
  );
}
