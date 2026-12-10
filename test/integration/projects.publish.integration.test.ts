import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { prisma } from "../../src/database/prisma.js";
import { writePublishedProject } from "../../src/modules/projects/projectDrafts.repository.js";
import { toProjectRows } from "../../src/modules/projects/projects.draft.mapper.js";
import { projectPublishSchema } from "../../src/modules/projects/projects.draft.schema.js";
import { toIsoDate } from "../../src/shared/date.js";
import {
  ADMIN,
  app,
  completeContent,
  createComplete,
  emptyContent,
  publish,
  site,
  taskTrackerId,
} from "./adminProjects.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn } from "./signIn.js";

beforeEach(async () => {
  await resetDatabase();
  await seedDatabase(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("publishing projects", () => {
  it("publishes a new project and the site shows it", async () => {
    const { agent } = await signIn(app);
    const id = await createComplete(agent);

    const response = await publish(agent, id, 1);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      status: "published",
      hasUnpublishedChanges: false,
      publishedAt: toIsoDate(new Date()),
    });
    expect((await site("new-project", "en")).body.data).toMatchObject({
      title: "New Project",
      slugs: { tr: "yeni-proje", en: "new-project" },
      order: 5,
    });
  });

  it("publishes saved changes and keeps the first date", async () => {
    const { agent } = await signIn(app);
    const id = await taskTrackerId();
    const before = (await agent.get(`${ADMIN}/${id}`)).body.data;
    before.content.translations.tr.title = "Yeni Başlık";
    await agent.put(`${ADMIN}/${id}`).send({ version: 1, content: before.content });

    const response = await publish(agent, id, 2);

    expect(response.status).toBe(200);
    expect(response.body.data.publishedAt).toBe(before.publishedAt);
    expect((await site("gorev-takibi")).body.data.title).toBe("Yeni Başlık");
  });

  it("refuses to publish a half-written draft", async () => {
    const { agent } = await signIn(app);
    const id = (await agent.post(ADMIN).send({ content: emptyContent() })).body.data.id;

    const response = await publish(agent, id, 1);
    const paths = (response.body.error.details as Array<{ path: string }>).map((d) => d.path);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(paths).toContain("translations.en.title");
    expect((await agent.get(`${ADMIN}/${id}`)).body.data.status).toBe("draft");
  });

  it("refuses a slug another project uses in another language", async () => {
    const { agent } = await signIn(app);
    const id = await createComplete(agent, "task-tracker", "new-project");

    const response = await publish(agent, id, 1);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("SLUG_TAKEN");
    expect(response.body.error.details[0].path).toBe("translations.tr.slug");
  });

  it("allows the same slug in both languages of one project", async () => {
    const { agent } = await signIn(app);
    const id = await createComplete(agent, "crm", "crm");

    expect((await publish(agent, id, 1)).status).toBe(200);
  });

  it("republishes without changing slugs", async () => {
    const { agent } = await signIn(app);
    const id = await taskTrackerId();

    expect((await publish(agent, id, 1)).status).toBe(200);
  });

  it("turns a database slug clash into slug-taken and changes nothing", async () => {
    const { agent } = await signIn(app);
    const id = await createComplete(agent);
    const clash = projectPublishSchema.parse(completeContent("gorev-takibi", "brand-new"));

    const outcome = await writePublishedProject({
      id,
      version: 1,
      rows: toProjectRows(clash),
      sortOrder: 5,
    });

    expect(outcome).toBe("slug-taken");
    expect(await prisma.project.findUnique({ where: { id } })).toBeNull();
    expect((await agent.get(`${ADMIN}/${id}`)).body.data.hasUnpublishedChanges).toBe(true);
    expect((await site("gorev-takibi")).body.data.title).toBe("Görev Takibi");
  });

  it("refuses a stale version when publishing", async () => {
    const { agent } = await signIn(app);
    const id = await createComplete(agent);
    await agent.put(`${ADMIN}/${id}`).send({ version: 1, content: completeContent() });

    const response = await publish(agent, id, 1);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("EDIT_CONFLICT");
  });
});

describe("unpublishing, discarding and deleting projects", () => {
  it("unpublish hides it and republishing keeps the first date", async () => {
    const { agent } = await signIn(app);
    const id = await taskTrackerId();
    const firstDate = (await agent.get(`${ADMIN}/${id}`)).body.data.publishedAt;

    const unpublished = await agent.post(`${ADMIN}/${id}/unpublish`);
    const hidden = await site("gorev-takibi");
    const again = await agent.post(`${ADMIN}/${id}/unpublish`);
    const republished = await publish(agent, id, 1);

    expect(unpublished.status).toBe(200);
    expect(unpublished.body.data.status).toBe("unpublished");
    expect(hidden.status).toBe(404);
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe("NOT_PUBLISHED");
    expect(republished.body.data).toMatchObject({ status: "published", publishedAt: firstDate });
  });

  it("discard brings back the published version", async () => {
    const { agent } = await signIn(app);
    const id = await taskTrackerId();
    const published = (await agent.get(`${ADMIN}/${id}`)).body.data.content;
    await agent.put(`${ADMIN}/${id}`).send({ version: 1, content: { ...published, year: 1999 } });

    const response = await agent.post(`${ADMIN}/${id}/discard`);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ version: 3, hasUnpublishedChanges: false });
    expect(response.body.data.content).toEqual(published);
  });

  it("cannot discard changes of a never published project", async () => {
    const { agent } = await signIn(app);
    const id = await createComplete(agent);

    const response = await agent.post(`${ADMIN}/${id}/discard`);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("NEVER_PUBLISHED");
  });

  it("delete removes the draft and the published copy", async () => {
    const { agent } = await signIn(app);
    const id = await taskTrackerId();

    const response = await agent.delete(`${ADMIN}/${id}`);

    expect(response.status).toBe(204);
    expect((await agent.get(`${ADMIN}/${id}`)).status).toBe(404);
    expect((await site("gorev-takibi")).status).toBe(404);
    expect(await prisma.projectTranslation.count({ where: { projectId: id } })).toBe(0);
  });

  it("answers 404 for a deleted project", async () => {
    const { agent } = await signIn(app);
    const id = await taskTrackerId();
    await agent.delete(`${ADMIN}/${id}`);

    expect((await publish(agent, id, 1)).status).toBe(404);
    expect((await agent.post(`${ADMIN}/${id}/unpublish`)).status).toBe(404);
    expect((await agent.post(`${ADMIN}/${id}/discard`)).status).toBe(404);
    expect((await agent.delete(`${ADMIN}/${id}`)).status).toBe(404);
  });
});
