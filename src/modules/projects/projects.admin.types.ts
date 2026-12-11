import type { DraftState } from "../../shared/drafts.js";
import type { Locale } from "../../shared/locale.js";
import type { ProjectDraftContent } from "./projects.draft.schema.js";

// What the admin panel receives for one project: its state and the whole draft.
export type AdminProject = DraftState & {
  sortOrder: number;
  content: ProjectDraftContent;
};

// A project in the admin list: its state and both titles, without the content.
export type AdminProjectSummary = DraftState & {
  sortOrder: number;
  titles: Record<Locale, string>;
};
