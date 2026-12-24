import { rm } from "node:fs/promises";

import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { mediaRoot } from "../../src/modules/media/media.storage.js";
import { app, completeContent, create, publish, site } from "./adminPosts.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn, type Agent } from "./signIn.js";

const ADMIN_MEDIA = "/api/v1/admin/media";
const PDF = Buffer.from("%PDF-1.7\n%%EOF");

let agent: Agent;

function picture(): Promise<Buffer> {
  return sharp({ create: { width: 1000, height: 500, channels: 3, background: "#16253a" } })
    .png()
    .toBuffer();
}

function upload(file: Buffer, contentType = "image/png") {
  return agent.post(`${ADMIN_MEDIA}?name=ekran.png`).set("Content-Type", contentType).send(file);
}

beforeEach(async () => {
  await resetDatabase();
  ({ agent } = await signIn(app));
});

afterAll(async () => {
  await rm(mediaRoot, { recursive: true, force: true });
});

describe("uploading", () => {
  it("stores a picture in two sizes, served to everyone and kept by browsers", async () => {
    const response = await upload(await picture());
    const { id, ...item } = response.body.data;

    expect(response.status).toBe(201);
    expect(item).toMatchObject({ kind: "IMAGE", name: "ekran.png", width: 1000, height: 500 });

    for (const file of [`${id}.webp`, `${id}-800.webp`]) {
      const served = await request(app).get(`/api/v1/media/${file}`);
      expect(served.status).toBe(200);
      expect(served.headers["content-type"]).toBe("image/webp");
      expect(served.headers["cache-control"]).toContain("immutable");
    }
  });

  it("stores a PDF", async () => {
    const response = await upload(PDF, "application/pdf");
    const served = await request(app).get(`/api/v1/media/${response.body.data.id}.pdf`);

    expect(response.body.data).toMatchObject({ kind: "DOCUMENT", width: null });
    expect(served.headers["content-type"]).toBe("application/pdf");
  });

  it.each([
    ["a text file sent as a picture", Buffer.from("hello"), "image/png"],
    ["a picture sent as a PDF", Buffer.from("hello"), "application/pdf"],
    ["an SVG", Buffer.from("<svg/>"), "image/svg+xml"],
  ])("refuses %s", async (_name, file, contentType) => {
    const response = await upload(file, contentType);

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].path).toBe("file");
  });

  it("refuses a file over 10 MB", async () => {
    const response = await upload(Buffer.alloc(11 * 1024 * 1024));

    expect(response.status).toBe(413);
  });

  it("needs a session", async () => {
    const response = await request(app)
      .post(`${ADMIN_MEDIA}?name=x.png`)
      .set("Origin", "http://localhost:3000");

    expect(response.status).toBe(401);
  });
});

describe("serving", () => {
  it.each(["..%2F..%2F.env", "package.json", "0193a000-0000-7000-8000-000000000001.html"])(
    "refuses the address %s",
    async (file) => {
      expect((await request(app).get(`/api/v1/media/${file}`)).status).toBe(400);
    },
  );

  it("answers 404 for a file that does not exist", async () => {
    const file = "0193a000-0000-7000-8000-000000000001.webp";
    const response = await request(app).get(`/api/v1/media/${file}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});

describe("pictures in content", () => {
  it("publishes a post with its picture, and keeps the file while it is used", async () => {
    const { id: imageId, width, height } = (await upload(await picture())).body.data;
    const content = { ...completeContent(), cover: null };
    const image = { id: imageId, width, height };
    const id = await create(agent, Object.assign(content, { image }));

    expect((await publish(agent, id, 1)).status).toBe(200);
    expect((await site("yeni-yazi")).body.data.image).toEqual(image);

    const refused = await agent.delete(`${ADMIN_MEDIA}/${imageId}`);
    expect(refused.status).toBe(409);
    expect(refused.body.error.code).toBe("MEDIA_IN_USE");

    await agent.delete(`/api/v1/admin/posts/${id}`);
    expect((await agent.delete(`${ADMIN_MEDIA}/${imageId}`)).status).toBe(204);
    expect((await request(app).get(`/api/v1/media/${imageId}.webp`)).status).toBe(404);
    expect((await agent.get(ADMIN_MEDIA)).body.data).toEqual([]);
  });
});
