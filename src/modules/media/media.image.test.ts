import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { ValidationError } from "../../shared/errors/index.js";
import { processImage } from "./media.image.js";

function picture(width: number, height: number) {
  return sharp({ create: { width, height, channels: 3, background: "#16253a" } });
}

describe("processImage", () => {
  it("makes a large and a small WebP and reports the large one's size", async () => {
    const input = await picture(3000, 1500).png().toBuffer();

    const result = await processImage(input);
    const small = await sharp(result.small).metadata();

    expect(result).toMatchObject({ width: 2400, height: 1200 });
    expect(small).toMatchObject({ format: "webp", width: 800, height: 400 });
  });

  it("never enlarges a small picture", async () => {
    const result = await processImage(await picture(300, 200).jpeg().toBuffer());

    expect(result).toMatchObject({ width: 300, height: 200 });
  });

  it("turns a rotated photo upright and drops its metadata", async () => {
    // Orientation 6: the camera was held sideways.
    const input = await picture(400, 200).withMetadata({ orientation: 6 }).jpeg().toBuffer();

    const result = await processImage(input);

    expect(result).toMatchObject({ width: 200, height: 400 });
    expect((await sharp(result.large).metadata()).exif).toBeUndefined();
  });

  it("refuses a file that is not a picture", async () => {
    await expect(processImage(Buffer.from("not a picture"))).rejects.toThrow(ValidationError);
  });
});
