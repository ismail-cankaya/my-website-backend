import { z } from "zod";

// The languages the site is written in. Same list as the frontend (src/lib/i18n/routing.ts).
export const LOCALES = ["tr", "en"] as const;

export type Locale = (typeof LOCALES)[number];

// Every endpoint that answers in one language validates its ?locale= with this.
export const localeSchema = z.enum(LOCALES);
