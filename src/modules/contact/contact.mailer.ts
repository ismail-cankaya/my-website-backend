import { createTransport } from "nodemailer";

import { env } from "../../config/env.js";
import { logger } from "../../shared/logger.js";
import type { NewContactMessage } from "./contact.schema.js";

/**
 * Tells the site's owner about a new message by e-mail. Optional: without
 * SMTP_URL and CONTACT_NOTIFY_EMAIL nothing is sent, the message waits in the
 * panel. A mail server that is down never costs a message: it is already saved,
 * so the failure is only logged.
 */
export async function notifyOwner(message: NewContactMessage): Promise<void> {
  const { SMTP_URL: smtpUrl, CONTACT_NOTIFY_EMAIL: owner } = env;
  if (!smtpUrl || !owner) return;

  try {
    await createTransport(smtpUrl).sendMail({
      // Sent from the owner's own address: a visitor's address here would look
      // forged and land in spam. "Reply" still goes to the visitor.
      from: owner,
      to: owner,
      replyTo: { name: message.name, address: message.email },
      subject: `[Site] ${message.subject}`,
      text: `${message.name} <${message.email}>\n\n${message.message}`,
    });
  } catch (error) {
    logger.error({ err: error }, "Contact notification could not be sent");
  }
}
