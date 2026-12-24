import { z } from "zod";

import { imageAltSchema, optionalImageSchema } from "../../shared/image.schema.js";

// The person behind the site: the about page, the CV and the contact links.
// Unlike projects and posts there is no draft: what is saved is live. So one
// schema checks it. Every part may be left empty; the site hides an empty part.

const MAX = {
  headline: 200,
  location: 100,
  bio: 5000,
  link: 500,
  skillTitle: 100,
  skill: 50,
  entryTitle: 200,
  place: 200,
  description: 2000,
} as const;

const MAX_SKILL_GROUPS = 10;
const MAX_SKILLS = 30;
const MAX_ENTRIES = 50;

function text(max: number) {
  return z.string().trim().max(max);
}

function requiredText(max: number) {
  return text(max).min(1, "Required");
}

/** Empty, or a full https address. */
const optionalLink = text(MAX.link).refine(
  (link) => link === "" || z.url({ protocol: /^https$/ }).safeParse(link).success,
  { message: "Use a full address that starts with https://" },
);

const optionalEmail = text(200).refine(
  (email) => email === "" || z.email().safeParse(email).success,
  { message: "Invalid email" },
);

function inEachLanguage<Schema extends z.ZodType>(schema: Schema) {
  return z.object({ tr: schema, en: schema });
}

const translationSchema = z.object({
  headline: text(MAX.headline),
  location: text(MAX.location),
  // Paragraphs are separated by an empty line.
  bio: text(MAX.bio),
  photoAlt: imageAltSchema,
  // The id of an uploaded PDF: /api/v1/media/<id>.pdf
  cv: z.uuid().nullable(),
});

const skillGroupSchema = z.object({
  title: inEachLanguage(requiredText(MAX.skillTitle)),
  items: z.array(requiredText(MAX.skill)).min(1, "Required").max(MAX_SKILLS),
});

const yearSchema = z.number().int().min(1950).max(2100);

export const TIMELINE_KINDS = ["education", "work", "competition", "certificate"] as const;

const timelineEntrySchema = z
  .object({
    kind: z.enum(TIMELINE_KINDS),
    startYear: yearSchema,
    // null: still going on.
    endYear: yearSchema.nullable(),
    url: optionalLink,
    title: inEachLanguage(requiredText(MAX.entryTitle)),
    // A school, a company, an organizer.
    place: inEachLanguage(text(MAX.place)),
    description: inEachLanguage(text(MAX.description)),
  })
  .refine((entry) => entry.endYear === null || entry.endYear >= entry.startYear, {
    path: ["endYear"],
    message: "Ends before it starts",
  });

export const profileContentSchema = z.object({
  photo: optionalImageSchema,
  email: optionalEmail,
  links: z.object({ github: optionalLink, linkedin: optionalLink, x: optionalLink }),
  skills: z.array(skillGroupSchema).max(MAX_SKILL_GROUPS),
  timeline: z.array(timelineEntrySchema).max(MAX_ENTRIES),
  translations: inEachLanguage(translationSchema),
});

export type ProfileContent = z.output<typeof profileContentSchema>;

function emptyTranslation(): ProfileContent["translations"]["tr"] {
  return { headline: "", location: "", bio: "", photoAlt: "", cv: null };
}

/** Before the first save: everything is there, nothing is filled in. */
export function emptyProfileContent(): ProfileContent {
  return {
    photo: null,
    email: "",
    links: { github: "", linkedin: "", x: "" },
    skills: [],
    timeline: [],
    translations: { tr: emptyTranslation(), en: emptyTranslation() },
  };
}
