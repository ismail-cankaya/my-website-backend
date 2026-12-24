import { prisma } from "../../database/prisma.js";
import type { ContactMessage } from "../../generated/prisma/client.js";
import type { NewContactMessage } from "./contact.schema.js";

export async function createMessage(message: NewContactMessage): Promise<ContactMessage> {
  return prisma.contactMessage.create({ data: message });
}

type MessagePage = { messages: ContactMessage[]; total: number; unread: number };

/** One page of messages, newest first, with the total and the unread count. */
export async function findMessages(input: { skip: number; take: number }): Promise<MessagePage> {
  // One transaction: the page and both counts are read from the same moment.
  const [messages, total, unread] = await prisma.$transaction([
    prisma.contactMessage.findMany({
      ...input,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);
  return { messages, total, unread };
}

/** False when there is no such message. */
export async function updateMessage(id: string, data: { isRead: boolean }): Promise<boolean> {
  const { count } = await prisma.contactMessage.updateMany({ where: { id }, data });
  return count === 1;
}

/** False when there is no such message. */
export async function deleteMessage(id: string): Promise<boolean> {
  const { count } = await prisma.contactMessage.deleteMany({ where: { id } });
  return count === 1;
}
