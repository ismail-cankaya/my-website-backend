import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "../../config/env.js";

// Uploaded files live in one folder on the server's disk (MEDIA_DIR). Only this
// file knows that: moving to an object store (S3, R2) later changes nothing else.
export const mediaRoot = path.resolve(env.MEDIA_DIR);

export type StoredFile = { name: string; data: Buffer };

export async function writeMediaFiles(files: StoredFile[]): Promise<void> {
  await mkdir(mediaRoot, { recursive: true });
  // wx: never overwrite. Every upload has a new id, so an existing file is a bug.
  await Promise.all(
    files.map((file) => writeFile(path.join(mediaRoot, file.name), file.data, { flag: "wx" })),
  );
}

/** Removes files; one that is already gone is not an error. */
export async function removeMediaFiles(names: string[]): Promise<void> {
  await Promise.all(names.map((name) => rm(path.join(mediaRoot, name), { force: true })));
}
