import type { Request, Response } from "express";

import { getAuthenticatedUser } from "../auth/requireAuth.js";
import { publishBodySchema } from "../../shared/drafts.js";
import { idParamsSchema } from "../../shared/id.js";
import { getValidated } from "../../shared/middleware/validate.js";
import {
  createPostBodySchema,
  listAdminPostsQuerySchema,
  savePostBodySchema,
} from "./posts.admin.schema.js";
import {
  createPost,
  deletePost,
  discardPostChanges,
  getAdminPost,
  listAdminPosts,
  publishPost,
  savePost,
  unpublishPost,
} from "./posts.admin.service.js";

export async function showAdminPosts(_request: Request, response: Response): Promise<void> {
  const query = getValidated(response, "query", listAdminPostsQuerySchema);
  const { posts, meta } = await listAdminPosts(query);
  response.json({ data: posts, meta });
}

export async function showAdminPost(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  response.json({ data: await getAdminPost(id) });
}

export async function addPost(_request: Request, response: Response): Promise<void> {
  const { content } = getValidated(response, "body", createPostBodySchema);
  const user = getAuthenticatedUser(response);

  const post = await createPost({ content, userId: user.id });
  response.status(201).json({ data: post });
}

export async function updatePost(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  const { version, content } = getValidated(response, "body", savePostBodySchema);
  const user = getAuthenticatedUser(response);

  const post = await savePost({ id, version, content, userId: user.id });
  response.json({ data: post });
}

export async function publish(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  const { version } = getValidated(response, "body", publishBodySchema);
  response.json({ data: await publishPost({ id, version }) });
}

export async function unpublish(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  response.json({ data: await unpublishPost(id) });
}

export async function discardChanges(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  const user = getAuthenticatedUser(response);
  response.json({ data: await discardPostChanges({ id, userId: user.id }) });
}

export async function removePost(_request: Request, response: Response): Promise<void> {
  const { id } = getValidated(response, "params", idParamsSchema);
  await deletePost(id);
  response.status(204).end();
}
