import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";
import { resetDatabase } from "./resetDatabase.js";
import { signIn } from "./signIn.js";

const CONTACT = "/api/v1/contact";
const INBOX = "/api/v1/admin/messages";

const MESSAGE = {
  name: "Ada Yılmaz",
  email: "ada@example.com",
  subject: "Yeni proje",
  message: "Bir mobil uygulama için görüşmek istiyorum.",
  locale: "tr",
};

// Every test gets its own app, so the rate limit starts from zero.
let app: ReturnType<typeof createApp>;

beforeEach(async () => {
  await resetDatabase();
  app = createApp();
});

function send(message: object = MESSAGE) {
  return request(app).post(CONTACT).send(message);
}

describe("sending a message", () => {
  it("reaches the inbox, newest first and unread", async () => {
    expect((await send()).status).toBe(204);
    await send({ ...MESSAGE, subject: "İkinci" });

    const { agent } = await signIn(app);
    const inbox = await agent.get(INBOX);

    expect(inbox.body.meta).toEqual({ page: 1, pageSize: 20, total: 2, unread: 2 });
    expect(inbox.body.data[0]).toMatchObject({ subject: "İkinci", isRead: false });
    expect(inbox.body.data[1]).toMatchObject(MESSAGE);
  });

  it("names every wrong field", async () => {
    const response = await send({ ...MESSAGE, email: "ada@", message: "kısa" });
    const paths = response.body.error.details.map((detail: { path: string }) => detail.path);

    expect(response.status).toBe(400);
    expect(paths).toEqual(["email", "message"]);
  });

  it("stops the eleventh message of the same address", async () => {
    for (let count = 0; count < 10; count += 1) expect((await send()).status).toBe(204);

    const response = await send();
    expect(response.status).toBe(429);
    expect(response.headers).toHaveProperty("retry-after");
  });
});

describe("the inbox", () => {
  it("is closed to visitors", async () => {
    expect((await request(app).get(INBOX)).status).toBe(401);
  });

  it("marks a message as read and deletes it", async () => {
    await send();
    const { agent } = await signIn(app);
    const { id } = (await agent.get(INBOX)).body.data[0];

    expect((await agent.put(`${INBOX}/${id}`).send({ isRead: true })).status).toBe(204);
    expect((await agent.get(INBOX)).body.meta.unread).toBe(0);

    expect((await agent.delete(`${INBOX}/${id}`)).status).toBe(204);
    expect((await agent.delete(`${INBOX}/${id}`)).status).toBe(404);
    expect((await agent.put(`${INBOX}/${id}`).send({ isRead: true })).status).toBe(404);
  });
});
