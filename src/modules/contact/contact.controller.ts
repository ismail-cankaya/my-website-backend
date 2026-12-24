import type { Request, Response } from "express";

import { idParamsSchema } from "../../shared/id.js";
import { getValidated } from "../../shared/middleware/validate.js";
import {
  contactBodySchema,
  listMessagesQuerySchema,
  markMessageBodySchema,
} from "./contact.schema.js";
import { listMessages, markMessage, receiveMessage, removeMessage } from "./contact.service.js";

export async function addMessage(_request: Request, response: Response): Promise<void> {
  await receiveMessage(getValidated(response, "body", contactBodySchema));
  response.status(204).end();
}

export async function showMessages(_request: Request, response: Response): Promise<void> {
  const query = getValidated(response, "query", listMessagesQuerySchema);
  const { messages, meta } = await listMessages(query);
  response.json({ data: messages, meta });
}

export async function updateMessageState(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  const { isRead } = getValidated(response, "body", markMessageBodySchema);
  await markMessage(id, isRead);
  response.status(204).end();
}

export async function deleteMessageItem(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  await removeMessage(id);
  response.status(204).end();
}
