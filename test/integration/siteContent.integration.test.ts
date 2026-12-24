import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { importSiteContent } from "../../prisma/site-content/importSiteContent.js";
import { SITE_PROJECTS } from "../../prisma/site-content/projects.js";
import { prisma } from "../../src/database/prisma.js";
import { listProjects } from "../../src/modules/projects/projects.service.js";
import { createAdmin } from "../../src/modules/users/users.service.js";
import { resetDatabase } from "./resetDatabase.js";

const TITLES = SITE_PROJECTS.map((project) => project.content.translations.tr.title);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
});

async function createUserId(): Promise<string> {
  const admin = await createAdmin({
    email: "owner@example.com",
    name: "Owner",
    password: "a-long-test-password",
  });
  return admin.id;
}

describe("importSiteContent", () => {
  it("publishes every project in both languages, with its picture", async () => {
    const summary = await importSiteContent(await createUserId());

    expect(summary).toEqual({ added: TITLES, skipped: [] });
    const [tr, en] = [await listProjects({ locale: "tr" }), await listProjects({ locale: "en" })];
    expect(tr.map((project) => project.title)).toEqual(TITLES);
    expect(en).toHaveLength(TITLES.length);
    expect(tr.map((project) => project.image !== null)).toEqual(
      SITE_PROJECTS.map((project) => project.imageFile !== null),
    );
  });

  it("changes nothing when it runs again", async () => {
    const userId = await createUserId();
    await importSiteContent(userId);

    expect(await importSiteContent(userId)).toEqual({ added: [], skipped: TITLES });
    expect(await prisma.media.count()).toBe(2);
  });
});
