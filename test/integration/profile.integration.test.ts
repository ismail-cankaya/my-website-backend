import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";
import { emptyProfileContent } from "../../src/modules/profile/profile.content.schema.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn } from "./signIn.js";

const PROFILE = "/api/v1/profile";
const ADMIN_PROFILE = "/api/v1/admin/profile";

const app = createApp();

function filledContent() {
  const content = emptyProfileContent();
  content.translations.tr.headline = "Yazılım geliştirici";
  content.links.github = "https://github.com/example";
  return content;
}

beforeEach(async () => {
  await resetDatabase();
});

describe("the profile", () => {
  it("is empty, not missing, before the first save", async () => {
    const response = await request(app).get(`${PROFILE}?locale=tr`);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ headline: "", photo: null, cv: null, timeline: [] });
  });

  it("is on the site as soon as it is saved", async () => {
    const { agent } = await signIn(app);

    const saved = await agent.put(ADMIN_PROFILE).send({ version: 0, content: filledContent() });
    expect(saved.status).toBe(200);
    expect(saved.body.data).toMatchObject({ version: 1, content: filledContent() });

    const site = await request(app).get(`${PROFILE}?locale=tr`);
    expect(site.body.data).toMatchObject({
      headline: "Yazılım geliştirici",
      links: { github: "https://github.com/example" },
    });
  });

  it("refuses a save that started from an older version", async () => {
    const { agent } = await signIn(app);
    const save = (version: number) =>
      agent.put(ADMIN_PROFILE).send({ version, content: filledContent() });

    expect((await save(0)).status).toBe(200);
    expect((await save(0)).status).toBe(409);
    expect((await save(1)).body.data.version).toBe(2);
    expect((await save(1)).body.error.code).toBe("EDIT_CONFLICT");
  });

  it("can be changed by a signed-in admin only", async () => {
    expect((await request(app).get(ADMIN_PROFILE)).status).toBe(401);
  });
});
