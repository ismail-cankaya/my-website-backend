import type { NextFunction, Request, Response } from "express";

import { NotFoundError, ValidationError } from "../../shared/errors/index.js";
import { idParamsSchema } from "../../shared/id.js";
import { getValidated } from "../../shared/middleware/validate.js";
import { mediaFileParamsSchema, uploadQuerySchema } from "./media.schema.js";
import { listMedia, removeMedia, uploadMedia } from "./media.service.js";
import { mediaRoot } from "./media.storage.js";

// express.raw() leaves a Buffer only for the file types the route accepts.
function getUploadedFile(request: Request): Buffer {
  const body: unknown = request.body;
  if (Buffer.isBuffer(body) && body.length > 0) return body;

  throw new ValidationError("Send a picture or a PDF as the request body", [
    { path: "file", message: "Unsupported file type" },
  ]);
}

export async function addMedia(request: Request, response: Response): Promise<void> {
  const { name } = getValidated(response, "query", uploadQuerySchema);
  const data = getUploadedFile(request);
  const contentType = (request.get("Content-Type") ?? "").split(";")[0]?.trim() ?? "";

  response.status(201).json({ data: await uploadMedia({ name, contentType, data }) });
}

export async function showMedia(_request: Request, response: Response): Promise<void> {
  response.json({ data: await listMedia() });
}

export async function deleteMediaItem(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  await removeMedia(id);
  response.status(204).end();
}

// A file never changes under its address (every upload gets a new id), so
// browsers may keep it for a year without asking again.
export function sendMediaFile(_request: Request, response: Response, next: NextFunction): void {
  const { file } = getValidated(response, "params", mediaFileParamsSchema);

  response.sendFile(file, { root: mediaRoot, maxAge: "1y", immutable: true }, (error) => {
    if (!error) return;
    next("status" in error && error.status === 404 ? new NotFoundError("File not found") : error);
  });
}
