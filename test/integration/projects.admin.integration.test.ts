import { randomUUID } from "node:crypto";

import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { seedDatabase } from "../../prisma/seed-data/seedDatabase.js";
import { createApp } from "../../src/app.js";
import { prisma } from "../../src/database/prisma.js";
import { writePublishedProject } from "../../src/modules/projects/projectDrafts.repository.js";
import { toProjectRows } from "../../src/modules/projects/projects.draft.mapper.js";
import { projectPublishSchema } from "../../src/modules/projects/projects.draft.schema.js";
import { toIsoDate } from "../../src/shared/date.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn } from "./signIn.js";

const app = createApp();
const ADMIN = "/api/v1/admin/projects";

type Agent = Awaited<ReturnType<typeof signIn>>["agent"];

type Translation = Record<string, string>;
type Content = {
  year: number | null;
  technologies: string[];
  isFeatured: boolean;
  visual: string | null;
  translations: { tr: Translation; en: Translation };
  metrics: unknown[];
};

function translation(slug: string, title: string): Translation {
  return {
    slug,
    title,
    category: "Web application",
    headline: "Headline",
    summary: "Summary",
    platform: "Web",
    role: "Design and development",
    problem: "Problem",
    solution: "Solution",
    result: "Result",
  };
}

// A complete project that can be published as it is.
function completeContent(trSlug = "yeni-proje", enSlug = "new-project"): Content {
  return {
    year: 2026,
    technologies: ["Next.js"],
    isFeatured: false,
    visual: "grid",
    translations: {
      tr: translation(trSlug, "Yeni Proje"),
      en: translation(enSlug, "New Project"),
    },
    metrics: [{ value: 12, format: "number", decimals: null, label: { tr: "ekip", en: "team" } }],
  };
}

// What the panel sends for a new, untouched form.
function emptyContent(): Content {
  return {
    year: null,
    technologies: [],
    isFeatured: false,
    visual: null,
    translations: { tr: translation("", ""), en: translation("", "") },
    metrics: [],
  };
}

// The seeded project "gorev-takibi" (tr) / "task-tracker" (en).
async function taskTrackerId(): Promise<string> {
  const row = await prisma.projectTranslation.findFirstOrThrow({ where: { slug: "gorev-takibi" } });
  return row.projectId;
}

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

// Creates a complete draft and returns its id (version 1).
async function createComplete(agent: Agent, trSlug?: string, enSlug?: string): Promise<string> {
  const response = await agent.post(ADMIN).send({ content: completeContent(trSlug, enSlug) });
  return response.body.data.id as string;
}

function publish(agent: Agent, id: string, version: number) {
  return agent.post(`${ADMIN}/${id}/publish`).send({ version });
}

function site(slug: string, locale = "tr") {
  return request(app).get(`/api/v1/projects/${slug}?locale=${locale}`);
}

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
