import type { DraftState } from "../../shared/drafts.js";
import type { Locale } from "../../shared/locale.js";
import type { PostDraftContent } from "./posts.draft.schema.js";
import type { PostTypeName } from "./posts.types.js";

// What the admin panel receives for one post: its state and the whole draft.
export type AdminPost = DraftState & {
  content: PostDraftContent;
};

// A post in the admin list: its state, type and both titles, without the content.
export type AdminPostSummary = DraftState & {
  type: PostTypeName;
  titles: Record<Locale, string>;
};
