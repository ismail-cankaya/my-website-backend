import { randomUUID } from "node:crypto";

import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { prisma } from "../../src/database/prisma.js";
import { ADMIN, app, completeContent, emptyContent, taskTrackerId } from "./adminProjects.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn } from "./signIn.js";

beforeEach(async () => {
  await resetDatabase();
  await seedDatabase(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("creating and saving project drafts", () => {
  it("creates a half-written draft at the end of the list", async () => {
    const { agent, user } = await signIn(app);

    const response = await agent.post(ADMIN).send({ content: emptyContent() });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      version: 1,
      status: "draft",
      hasUnpublishedChanges: true,
      publishedAt: null,
      sortOrder: 5,
      updatedBy: { id: user.id, name: "Admin" },
      content: emptyContent(),
    });
  });

  it("lists drafts and published projects with both titles", async () => {
    const { agent } = await signIn(app);
    await agent.post(ADMIN).send({ content: completeContent() });

    const response = await agent.get(ADMIN);
    const projects = response.body.data as Array<Record<string, unknown>>;

    expect(response.status).toBe(200);
    expect(projects).toHaveLength(5);
    expect(projects.map((project) => project.sortOrder)).toEqual([1, 2, 3, 4, 5]);
    expect(projects[0]).toMatchObject({
      status: "published",
      hasUnpublishedChanges: false,
      titles: { tr: "Görev Takibi", en: "Task Tracker" },
    });
    expect(projects[0]).not.toHaveProperty("content");
    expect(projects[4]).toMatchObject({ status: "draft", titles: { en: "New Project" } });
  });

  it("saving does not change the site", async () => {
    const { agent } = await signIn(app);
    const id = await taskTrackerId();
    const draft = (await agent.get(`${ADMIN}/${id}`)).body.data;
    draft.content.translations.tr.title = "Yeni Başlık";

    const saved = await agent.put(`${ADMIN}/${id}`).send({ version: 1, content: draft.content });
    const site = await request(app).get("/api/v1/projects/gorev-takibi?locale=tr");

    expect(saved.status).toBe(200);
    expect(saved.body.data).toMatchObject({
      version: 2,
      status: "published",
      hasUnpublishedChanges: true,
    });
    expect(saved.body.data.content.translations.tr.title).toBe("Yeni Başlık");
    expect(site.body.data.title).toBe("Görev Takibi");
  });

  it("refuses a stale version and keeps the first save", async () => {
    const first = await signIn(app, "First");
    const second = await signIn(app, "Second");
    const id = await taskTrackerId();
    const content = (await first.agent.get(`${ADMIN}/${id}`)).body.data.content;

    await first.agent
      .put(`${ADMIN}/${id}`)
      .send({ version: 1, content: { ...content, year: 2030 } });
    const late = await second.agent
      .put(`${ADMIN}/${id}`)
      .send({ version: 1, content: { ...content, year: 1999 } });
    const now = await first.agent.get(`${ADMIN}/${id}`);

    expect(late.status).toBe(409);
    expect(late.body.error.code).toBe("EDIT_CONFLICT");
    expect(now.body.data).toMatchObject({ version: 2, updatedBy: { name: "First" } });
    expect(now.body.data.content.year).toBe(2030);
  });

  it("refuses a body that is not a project form", async () => {
    const { agent } = await signIn(app);

    const response = await agent.post(ADMIN).send({ content: { year: "soon" } });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("answers a bad id with 400 and an unknown one with 404", async () => {
    const { agent } = await signIn(app);
    const unknown = randomUUID();

    expect((await agent.get(`${ADMIN}/abc`)).status).toBe(400);
    expect(
      (await agent.put(`${ADMIN}/abc`).send({ version: 1, content: emptyContent() })).status,
    ).toBe(400);
    expect((await agent.get(`${ADMIN}/${unknown}`)).status).toBe(404);
    expect(
      (await agent.put(`${ADMIN}/${unknown}`).send({ version: 1, content: emptyContent() })).status,
    ).toBe(404);
  });

  it("opens every seeded project", async () => {
    const { agent } = await signIn(app);
    const projects = await prisma.projectDraft.findMany();

    for (const project of projects) {
      expect((await agent.get(`${ADMIN}/${project.id}`)).status).toBe(200);
    }
  });
});

describe("reordering projects", () => {
  it("reorders the admin list and the site", async () => {
    const { agent } = await signIn(app);
    const ids = ((await agent.get(ADMIN)).body.data as Array<{ id: string }>).map((p) => p.id);

    const response = await agent.put(`${ADMIN}/order`).send({ ids: [...ids].reverse() });
    const adminOrder = ((await agent.get(ADMIN)).body.data as Array<{ id: string }>).map(
      (p) => p.id,
    );
    const siteOrder = (
      (await request(app).get("/api/v1/projects?locale=tr")).body.data as Array<{ id: string }>
    ).map((p) => p.id);

    expect(response.status).toBe(204);
    expect(adminOrder).toEqual([...ids].reverse());
    expect(siteOrder).toEqual([...ids].reverse());
  });

  it("refuses a list that is not every project exactly once", async () => {
    const { agent } = await signIn(app);
    const ids = ((await agent.get(ADMIN)).body.data as Array<{ id: string }>).map((p) => p.id);

    for (const wrong of [ids.slice(1), [...ids, randomUUID()], [...ids.slice(1), ids[1]]]) {
      expect((await agent.put(`${ADMIN}/order`).send({ ids: wrong })).status).toBe(400);
    }
    const after = ((await agent.get(ADMIN)).body.data as Array<{ id: string }>).map((p) => p.id);
    expect(after).toEqual(ids);
  });
});
