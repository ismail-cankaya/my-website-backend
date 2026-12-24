import { randomUUID } from "node:crypto";

import { ConflictError, NotFoundError, ValidationError } from "../../shared/errors/index.js";
import { processImage } from "./media.image.js";
import {
  createMedia,
  deleteMedia,
  findAllMedia,
  findMedia,
  isMediaInUse,
  type MediaRecord,
} from "./media.repository.js";
import { DOCUMENT_TYPE, IMAGE_TYPES } from "./media.schema.js";
import { removeMediaFiles, writeMediaFiles, type StoredFile } from "./media.storage.js";
import type { MediaItem, MediaKind } from "./media.types.js";

type UploadInput = { name: string; contentType: string; data: Buffer };
type NewFile = Pick<MediaRecord, "kind" | "width" | "height"> & { files: StoredFile[] };

const PDF_SIGNATURE = "%PDF-";

function getFileNames(id: string, kind: MediaKind): string[] {
  return kind === "IMAGE" ? [`${id}.webp`, `${id}-800.webp`] : [`${id}.pdf`];
}

function toMediaItem({ createdAt, ...record }: MediaRecord): MediaItem {
  return { ...record, createdAt: createdAt.toISOString() };
}

async function prepareImage(id: string, data: Buffer): Promise<NewFile> {
  const { large, small, width, height } = await processImage(data);
  const files = [
    { name: `${id}.webp`, data: large },
    { name: `${id}-800.webp`, data: small },
  ];
  return { kind: "IMAGE", width, height, files };
}

function prepareDocument(id: string, data: Buffer): NewFile {
  if (data.subarray(0, PDF_SIGNATURE.length).toString("latin1") !== PDF_SIGNATURE) {
    throw new ValidationError("The file is not a PDF", [{ path: "file", message: "Not a PDF" }]);
  }
  return { kind: "DOCUMENT", width: null, height: null, files: [{ name: `${id}.pdf`, data }] };
}

async function prepareFile(id: string, { contentType, data }: UploadInput): Promise<NewFile> {
  if (IMAGE_TYPES.includes(contentType)) return prepareImage(id, data);
  if (contentType === DOCUMENT_TYPE) return prepareDocument(id, data);

  throw new ValidationError("This file type cannot be uploaded", [
    { path: "file", message: "Unsupported file type" },
  ]);
}

/** Checks, converts and stores a file. The row is written last: no row without its files. */
export async function uploadMedia(input: UploadInput): Promise<MediaItem> {
  const id = randomUUID();
  const { files, kind, width, height } = await prepareFile(id, input);
  await writeMediaFiles(files);

  try {
    const byteSize = files.reduce((total, file) => total + file.data.length, 0);
    return toMediaItem(await createMedia({ id, kind, width, height, byteSize, name: input.name }));
  } catch (error) {
    await removeMediaFiles(files.map((file) => file.name));
    throw error;
  }
}

export async function listMedia(): Promise<MediaItem[]> {
  return (await findAllMedia()).map(toMediaItem);
}

/** Deletes a file nothing uses. A picture on a page (or in a draft) stays: 409. */
export async function removeMedia(id: string): Promise<void> {
  const media = await findMedia(id);
  if (!media) throw new NotFoundError("File not found");
  if (await isMediaInUse(id)) {
    throw new ConflictError("MEDIA_IN_USE", "The file is used by some content");
  }

  await deleteMedia(id);
  await removeMediaFiles(getFileNames(id, media.kind));
}
