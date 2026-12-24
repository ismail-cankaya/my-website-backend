import type { ContentImage } from "../../shared/image.schema.js";
import type { ProfileContent } from "./profile.content.schema.js";

export type TimelineEntryView = {
  kind: ProfileContent["timeline"][number]["kind"];
  startYear: number;
  // null: still going on.
  endYear: number | null;
  url: string;
  title: string;
  place: string;
  description: string;
};

// The profile in one language, as the site shows it. An empty text, list or
// null means "not filled in": the site leaves that part out.
export type LocalizedProfile = {
  photo: ContentImage | null;
  photoAlt: string;
  headline: string;
  location: string;
  bio: string;
  email: string;
  links: ProfileContent["links"];
  // The id of the CV in this language: /api/v1/media/<id>.pdf
  cv: string | null;
  skills: Array<{ title: string; items: string[] }>;
  timeline: TimelineEntryView[];
};

// The profile as the panel's form edits it.
export type AdminProfile = {
  version: number;
  content: ProfileContent;
  // null before the first save.
  updatedAt: string | null;
};
