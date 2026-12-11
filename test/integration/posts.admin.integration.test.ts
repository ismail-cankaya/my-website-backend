import { randomUUID } from "node:crypto";

import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { prisma } from "../../src/database/prisma.js";
import {
  ADMIN,
  app,
  completeContent,
  create,
  emptyContent,
  monolithId,
  paragraphs,
  site,
  type Body,
} from "./adminPosts.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn } from "./signIn.js";

beforeEach(async () => {
  await resetDatabase();
  await seedDatabase(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("post drafts", () => {
  it("creates a half-written news draft", async () => {
    const { agent, user } = await signIn(app);

    const response = await agent.post(ADMIN).send({ content: emptyContent() });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      version: 1,
      status: "draft",
      hasUnpublishedChanges: true,
      publishedAt: null,
      updatedBy: { id: user.id, name: "Admin" },
      content: { type: "news", cover: null },
    });
  });

  it("saving does not change the site", async () => {
    const { agent } = await signIn(app);
    const id = await monolithId();
    const { content } = (await agent.get(`${ADMIN}/${id}`)).body.data;
    content.translations.tr.title = "Yeni Başlık";

    const response = await agent.put(`${ADMIN}/${id}`).send({ version: 1, content });

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ version: 2, hasUnpublishedChanges: true });
    expect((await site("monolitten-servislere-gecis")).body.data.title).not.toBe("Yeni Başlık");
  });

  it("refuses a save from a stale version", async () => {
    const first = await signIn(app, "First");
    const second = await signIn(app, "Second");
    const id = await create(first.agent);
    await first.agent.put(`${ADMIN}/${id}`).send({ version: 1, content: completeContent() });

    const response = await second.agent
      .put(`${ADMIN}/${id}`)
      .send({ version: 1, content: emptyContent() });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("EDIT_CONFLICT");
  });

  it("refuses a javascript: link in the body", async () => {
    const { agent } = await signIn(app);
    const content = completeContent();
    content.translations.tr.body = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "x",
              marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
            },
          ],
        },
      ],
    };

    const response = await agent.post(ADMIN).send({ content });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("answers 400 for a malformed id and 404 for an unknown one", async () => {
    const { agent } = await signIn(app);

    expect((await agent.get(`${ADMIN}/abc`)).status).toBe(400);
    expect((await agent.get(`${ADMIN}/${randomUUID()}`)).status).toBe(404);
    expect(
      (await agent.put(`${ADMIN}/${randomUUID()}`).send({ version: 1, content: emptyContent() }))
        .status,
    ).toBe(404);
  });

  it("opens every seeded post", async () => {
    const { agent } = await signIn(app);
    const posts = await prisma.post.findMany({ select: { id: true } });

    for (const { id } of posts) {
      expect((await agent.get(`${ADMIN}/${id}`)).status).toBe(200);
    }
  });
});

describe("the admin post list", () => {
  it("lists every post, newest change first, without content", async () => {
    const { agent } = await signIn(app);
    const id = await create(agent);

    const response = await agent.get(ADMIN);

    expect(response.status).toBe(200);
    expect(response.body.meta).toEqual({ page: 1, pageSize: 20, total: 7 });
    expect(response.body.data[0]).toMatchObject({
      id,
      type: "blog",
      status: "draft",
      titles: { tr: "Yeni Yazı", en: "New Post" },
    });
    expect(response.body.data[0]).not.toHaveProperty("content");
  });

  it("filters and pages the admin list", async () => {
    const { agent } = await signIn(app);
    const id = await create(agent);

    const news = await agent.get(`${ADMIN}?type=news`);
    const drafts = await agent.get(`${ADMIN}?status=draft`);
    const page = await agent.get(`${ADMIN}?pageSize=2&page=2`);
    const tooBig = await agent.get(`${ADMIN}?pageSize=51`);

    expect(news.body.data.map((post: { type: string }) => post.type)).toEqual(["news", "news"]);
    expect(drafts.body.data.map((post: { id: string }) => post.id)).toEqual([id]);
    expect(page.body.data).toHaveLength(2);
    expect(page.body.meta).toEqual({ page: 2, pageSize: 2, total: 7 });
    expect(tooBig.status).toBe(400);
  });

  it("filters unpublished posts", async () => {
    const { agent } = await signIn(app);
    const id = await monolithId();
    await agent.post(`${ADMIN}/${id}/unpublish`);

    const response = await agent.get(`${ADMIN}?status=unpublished`);

    expect(response.body.data.map((post: { id: string }) => post.id)).toEqual([id]);
  });
});

describe("post body size", () => {
  // Text nodes of 10 000 characters (the most one node may hold).
  function bodyOfSize(kilobytes: number): Body {
    const count = Math.ceil((kilobytes * 1024) / 10_000);
    return paragraphs(Array.from({ length: count }, () => "a".repeat(10_000)));
  }

  it("accepts a body larger than 100kb", async () => {
    const { agent } = await signIn(app);
    const content = completeContent();
    content.translations.tr.body = bodyOfSize(150);
    content.translations.en.body = bodyOfSize(150);

    const response = await agent.post(ADMIN).send({ content });

    expect(response.status).toBe(201);
  });

  it("refuses a request over 1 MB", async () => {
    const { agent } = await signIn(app);
    const content = completeContent();
    content.translations.tr.body = bodyOfSize(1_100);

    const response = await agent.post(ADMIN).send({ content });

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });
});
