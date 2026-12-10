import type { Request, Response } from "express";

import { getValidated } from "../../shared/middleware/validate.js";
import { listPostsQuerySchema, postParamsSchema, postQuerySchema } from "./posts.schema.js";
import { getPost, listPosts } from "./posts.service.js";

export async function showPosts(_request: Request, response: Response): Promise<void> {
  const query = getValidated(response, "query", listPostsQuerySchema);
  const { posts, meta } = await listPosts(query);
  response.json({ data: posts, meta });
}

export async function showPost(_request: Request, response: Response): Promise<void> {
  const { slug } = getValidated(response, "params", postParamsSchema);
  const { locale } = getValidated(response, "query", postQuerySchema);
  const post = await getPost({ locale, slug });
  response.json({ data: post });
}
