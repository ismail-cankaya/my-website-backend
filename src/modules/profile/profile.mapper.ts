import type { Locale } from "../../shared/locale.js";
import type { ProfileContent } from "./profile.content.schema.js";
import type { LocalizedProfile } from "./profile.types.js";

type TimelineEntry = ProfileContent["timeline"][number];

// Newest first; something still going on (endYear null) is newer than anything that ended.
function byNewest(first: TimelineEntry, second: TimelineEntry): number {
  const endOf = (entry: TimelineEntry) => entry.endYear ?? Number.MAX_SAFE_INTEGER;
  return endOf(second) - endOf(first) || second.startYear - first.startYear;
}

/** The profile in one language, the way the site shows it. */
export function toLocalizedProfile(content: ProfileContent, locale: Locale): LocalizedProfile {
  const { photo, email, links, skills, timeline, translations } = content;

  return {
    photo,
    email,
    links,
    ...translations[locale],
    skills: skills.map(({ title, items }) => ({ title: title[locale], items })),
    timeline: timeline.toSorted(byNewest).map((entry) => ({
      ...entry,
      title: entry.title[locale],
      place: entry.place[locale],
      description: entry.description[locale],
    })),
  };
}
