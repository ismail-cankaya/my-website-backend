import { z } from "zod";

// The file types the panel may upload. SVG is left out on purpose: it can carry scripts.
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const DOCUMENT_TYPE = "application/pdf";

export const MAX_UPLOAD_SIZE = "10mb";

// POST /admin/media?name=ekran.png: the file itself is the request body.
export const uploadQuerySchema = z.object({
  name: z.string().trim().min(1).max(200),
});

// GET /media/<id>.webp, /media/<id>-800.webp, /media/<id>.pdf. Nothing else can
// be asked for, so an address can never point outside the upload folder.
export const mediaFileParamsSchema = z.object({
  file: z.string().regex(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}((-800)?\.webp|\.pdf)$/),
});
