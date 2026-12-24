import { z } from "zod";

import { localeSchema } from "../../shared/locale.js";

// POST /contact. Same limits as the site's form (frontend: src/features/contact/schema.ts):
// the site checks first, for the visitor's language; the API never trusts that check.
export const contactBodySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(200).pipe(z.email()),
  subject: z.string().trim().min(2).max(150),
  message: z.string().trim().min(20).max(5000),
  // The language of the page the message was written on: the language to answer in.
  locale: localeSchema,
});

// GET /admin/messages?page=1&pageSize=20
export const listMessagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

// PUT /admin/messages/:id
export const markMessageBodySchema = z.object({ isRead: z.boolean() });

export type NewContactMessage = z.output<typeof contactBodySchema>;
export type ListMessagesQuery = z.output<typeof listMessagesQuerySchema>;
