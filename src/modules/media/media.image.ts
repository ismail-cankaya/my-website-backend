import sharp from "sharp";

import { ValidationError } from "../../shared/errors/index.js";

// The widest picture any page shows is about 1200 px; twice that for sharp screens.
const LARGE_WIDTH = 2400;
// For cards and phones. The number is part of the file name (media.storage.ts).
const SMALL_WIDTH = 800;
const QUALITY = 82;
// A tiny file can unpack into a huge picture and fill the memory ("decompression bomb").
const MAX_PIXELS = 50_000_000;

export type ProcessedImage = { large: Buffer; small: Buffer; width: number; height: number };

/**
 * Turns an uploaded picture into two WebP files. Rewriting it also proves that
 * it really is a picture and drops its metadata (a phone photo carries the
 * place it was taken).
 */
export async function processImage(input: Buffer): Promise<ProcessedImage> {
  try {
    // rotate(): applies the camera's orientation before the metadata is dropped.
    const source = sharp(input, { limitInputPixels: MAX_PIXELS }).rotate();
    const resizeTo = (width: number) =>
      source
        .clone()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toBuffer({ resolveWithObject: true });

    const [large, small] = await Promise.all([resizeTo(LARGE_WIDTH), resizeTo(SMALL_WIDTH)]);
    const { width, height } = large.info;
    return { large: large.data, small: small.data, width, height };
  } catch {
    throw new ValidationError("The file is not a readable picture", [
      { path: "file", message: "Unreadable picture" },
    ]);
  }
}
