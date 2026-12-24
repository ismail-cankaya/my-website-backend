import type { ContactMessage } from "../../generated/prisma/client.js";
import { NotFoundError } from "../../shared/errors/index.js";
import { notifyOwner } from "./contact.mailer.js";
import { createMessage, deleteMessage, findMessages, updateMessage } from "./contact.repository.js";
import type { ListMessagesQuery, NewContactMessage } from "./contact.schema.js";

type MessagesMeta = { page: number; pageSize: number; total: number; unread: number };

/** Saves a visitor's message, then tells the owner. The visitor does not wait for the e-mail. */
export async function receiveMessage(message: NewContactMessage): Promise<void> {
  await createMessage(message);
  void notifyOwner(message);
}

export async function listMessages({
  page,
  pageSize,
}: ListMessagesQuery): Promise<{ messages: ContactMessage[]; meta: MessagesMeta }> {
  const { messages, total, unread } = await findMessages({
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
  return { messages, meta: { page, pageSize, total, unread } };
}

export async function markMessage(id: string, isRead: boolean): Promise<void> {
  if (!(await updateMessage(id, { isRead }))) throw new NotFoundError("Message not found");
}

export async function removeMessage(id: string): Promise<void> {
  if (!(await deleteMessage(id))) throw new NotFoundError("Message not found");
}
