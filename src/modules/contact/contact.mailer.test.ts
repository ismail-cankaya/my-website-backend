import { beforeEach, describe, expect, it, vi } from "vitest";

const { sendMail, env } = vi.hoisted(() => ({
  sendMail: vi.fn(),
  env: { SMTP_URL: undefined, CONTACT_NOTIFY_EMAIL: undefined, LOG_LEVEL: "silent" } as Record<
    string,
    string | undefined
  >,
}));

vi.mock("nodemailer", () => ({ createTransport: () => ({ sendMail }) }));
vi.mock("../../config/env.js", () => ({ env }));

import { notifyOwner } from "./contact.mailer.js";

const MESSAGE = {
  name: "Ada",
  email: "ada@example.com",
  subject: "Merhaba",
  message: "Bir proje hakkında yazıyorum.",
  locale: "tr" as const,
};

beforeEach(() => {
  sendMail.mockReset();
  env.SMTP_URL = "smtps://user:pass@mail.example.com";
  env.CONTACT_NOTIFY_EMAIL = "owner@example.com";
});

describe("notifyOwner", () => {
  it("writes to the owner; a reply goes to the visitor", async () => {
    await notifyOwner(MESSAGE);

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "owner@example.com",
        replyTo: { name: "Ada", address: "ada@example.com" },
      }),
    );
  });

  it("sends nothing when e-mail is not set up", async () => {
    env.SMTP_URL = undefined;
    await notifyOwner(MESSAGE);

    expect(sendMail).not.toHaveBeenCalled();
  });

  it("does not throw when the mail server fails", async () => {
    sendMail.mockRejectedValue(new Error("connection refused"));

    await expect(notifyOwner(MESSAGE)).resolves.toBeUndefined();
  });
});
