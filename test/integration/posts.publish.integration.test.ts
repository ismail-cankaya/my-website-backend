import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { prisma } from "../../src/database/prisma.js";
import { toIsoDate } from "../../src/shared/date.js";
import {
  ADMIN,
  app,
  completeContent,
  create,
  emptyContent,
  monolithId,
  publish,
  site,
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

describe("publishing posts", () => {
  it("publishes a new post and the site shows it", async () => {
    const { agent } = await signIn(app);
    const id = await create(agent);

    const response = await publish(agent, id, 1);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      status: "published",
      hasUnpublishedChanges: false,
      publishedAt: toIsoDate(new Date()),
    });
    expect((await site("new-post", "en")).body.data).toMatchObject({
      title: "New Post",
      type: "blog",
    });
  });

  it("refuses to publish a half-written draft", async () => {
    const { agent } = await signIn(app);
    const id = await create(agent, emptyContent());

    const response = await publish(agent, id, 1);
    const paths = (response.body.error.details as Array<{ path: string }>).map((d) => d.path);

    expect(response.status).toBe(400);
    expect(paths).toEqual(expect.arrayContaining(["cover", "translations.en.body"]));
  });

  it("refuses a slug another post uses in another language", async () => {
    const { agent } = await signIn(app);
    const id = await create(agent, completeContent("from-monolith-to-modules", "new-post"));

    const response = await publish(agent, id, 1);

    expect(response.status).toBe(409);
    expect(response.body.error).toMatchObject({
      code: "SLUG_TAKEN",
      details: [{ path: "translations.tr.slug", message: "Used by another post (en)" }],
    });
  });

  it("a news post cannot take a blog post's slug", async () => {
    const { agent } = await signIn(app);
    const content = { ...completeContent("monolitten-servislere-gecis"), type: "news" as const };
    const id = await create(agent, content);

    const response = await publish(agent, id, 1);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("SLUG_TAKEN");
  });

  it("changing the type moves the post on the site", async () => {
    const { agent } = await signIn(app);
    const id = await monolithId();
    const { content } = (await agent.get(`${ADMIN}/${id}`)).body.data;
    await agent.put(`${ADMIN}/${id}`).send({ version: 1, content: { ...content, type: "news" } });

    await publish(agent, id, 2);

    expect((await site("monolitten-servislere-gecis")).body.data.type).toBe("news");
  });

  it("refuses a stale version when publishing", async () => {
    const { agent } = await signIn(app);
    const id = await create(agent);
    await agent.put(`${ADMIN}/${id}`).send({ version: 1, content: completeContent() });

    const response = await publish(agent, id, 1);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("EDIT_CONFLICT");
  });
});

describe("unpublishing, discarding and deleting posts", () => {
  it("unpublish hides it and republishing keeps the first date", async () => {
    const { agent } = await signIn(app);
    const id = await monolithId();
    const firstDate = (await agent.get(`${ADMIN}/${id}`)).body.data.publishedAt;

    const unpublished = await agent.post(`${ADMIN}/${id}/unpublish`);
    const hidden = await site("monolitten-servislere-gecis");
    const again = await agent.post(`${ADMIN}/${id}/unpublish`);
    const republished = await publish(agent, id, 1);

    expect(unpublished.body.data.status).toBe("unpublished");
    expect(hidden.status).toBe(404);
    expect(again.body.error.code).toBe("NOT_PUBLISHED");
    expect(republished.body.data).toMatchObject({ status: "published", publishedAt: firstDate });
  });

  it("discard brings back the published version", async () => {
    const { agent } = await signIn(app);
    const id = await monolithId();
    const published = (await agent.get(`${ADMIN}/${id}`)).body.data.content;
    await agent.put(`${ADMIN}/${id}`).send({ version: 1, content: { ...published, cover: null } });

    const response = await agent.post(`${ADMIN}/${id}/discard`);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ version: 3, hasUnpublishedChanges: false });
    expect(response.body.data.content).toEqual(published);
  });

  it("cannot discard changes of a never published post", async () => {
    const { agent } = await signIn(app);
    const id = await create(agent);

    const response = await agent.post(`${ADMIN}/${id}/discard`);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("NEVER_PUBLISHED");
  });

  it("delete removes the draft and the published copy", async () => {
    const { agent } = await signIn(app);
    const id = await monolithId();

    const response = await agent.delete(`${ADMIN}/${id}`);

    expect(response.status).toBe(204);
    expect((await agent.get(`${ADMIN}/${id}`)).status).toBe(404);
    expect((await site("monolitten-servislere-gecis")).status).toBe(404);
    expect(await prisma.postTranslation.count({ where: { postId: id } })).toBe(0);
  });

  it("answers 404 for a deleted post", async () => {
    const { agent } = await signIn(app);
    const id = await monolithId();
    await agent.delete(`${ADMIN}/${id}`);

    expect((await publish(agent, id, 1)).status).toBe(404);
    expect((await agent.post(`${ADMIN}/${id}/unpublish`)).status).toBe(404);
    expect((await agent.post(`${ADMIN}/${id}/discard`)).status).toBe(404);
    expect((await agent.delete(`${ADMIN}/${id}`)).status).toBe(404);
  });
});
