import { toSlugClashes, type DraftStatus } from "../../shared/drafts.js";
import { ConflictError, NotFoundError, ValidationError } from "../../shared/errors/index.js";
import { toErrorDetails } from "../../shared/middleware/validate.js";
import {
  createPostDraft,
  deletePostDraft,
  findPostDraft,
  findPostDrafts,
  restorePostDraft,
  savePostDraft,
  unpublishPostRow,
  writePublishedPost,
  type PostDraftRecord,
} from "./postDrafts.repository.js";
import type { AdminPost, AdminPostSummary } from "./posts.admin.types.js";
import {
  readPostDraftContent,
  toAdminPost,
  toAdminPostSummary,
  toPostDraftContent,
  toPostRows,
} from "./posts.draft.mapper.js";
import {
  postPublishSchema,
  type PostDraftContent,
  type PublishablePost,
} from "./posts.draft.schema.js";
import { findPostRecord, findPostSlugOwners } from "./posts.repository.js";
import type { PageMeta, PostTypeName } from "./posts.types.js";

type ListAdminPostsInput = {
  type?: PostTypeName;
  status?: DraftStatus;
  page: number;
  pageSize: number;
};
type CreatePostInput = { content: PostDraftContent; userId: string };
type SavePostInput = CreatePostInput & { id: string; version: number };
type PublishPostInput = { id: string; version: number };

const editConflict = () =>
  new ConflictError("EDIT_CONFLICT", "Someone else saved this post; reload it");

async function findDraftOrThrow(id: string): Promise<PostDraftRecord> {
  const record = await findPostDraft(id);
  if (!record) throw new NotFoundError("Post not found");
  return record;
}

export async function listAdminPosts({
  type,
  status,
  page,
  pageSize,
}: ListAdminPostsInput): Promise<{ posts: AdminPostSummary[]; meta: PageMeta }> {
  const { records, total } = await findPostDrafts({
    type,
    status,
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return { posts: records.map(toAdminPostSummary), meta: { page, pageSize, total } };
}

export async function getAdminPost(id: string): Promise<AdminPost> {
  return toAdminPost(await findDraftOrThrow(id));
}

export async function createPost(input: CreatePostInput): Promise<AdminPost> {
  return toAdminPost(await createPostDraft(input));
}

/** Saves the draft; the site does not change. 404 if gone, 409 if someone saved first. */
export async function savePost(input: SavePostInput): Promise<AdminPost> {
  if (!(await savePostDraft(input))) {
    await findDraftOrThrow(input.id);
    throw editConflict();
  }
  return getAdminPost(input.id);
}

// The strict check: a draft is published only when everything is filled in.
function parsePublishable(content: PostDraftContent): PublishablePost {
  const result = postPublishSchema.safeParse(content);
  if (!result.success) {
    throw new ValidationError(
      "The post is not ready to publish",
      toErrorDetails(result.error.issues),
    );
  }
  return result.data;
}

// A slug may be used by one post only, in any language and of any type.
async function assertSlugsAreFree(id: string, post: PublishablePost): Promise<void> {
  const { tr, en } = post.translations;
  const owners = await findPostSlugOwners({ slugs: [tr.slug, en.slug], exceptId: id });

  const clashes = toSlugClashes({ tr: tr.slug, en: en.slug }, owners, "post");
  if (clashes.length > 0) throw new ConflictError("SLUG_TAKEN", "The address is taken", clashes);
}

/** Same steps as publishing a project: version → strict check → free slugs → write. */
export async function publishPost({ id, version }: PublishPostInput): Promise<AdminPost> {
  const draft = await findDraftOrThrow(id);
  if (draft.version !== version) throw editConflict();

  const post = parsePublishable(readPostDraftContent(draft.content));
  await assertSlugsAreFree(id, post);

  const outcome = await writePublishedPost({ id, version, rows: toPostRows(post) });
  if (outcome === "edit-conflict") throw editConflict();
  if (outcome === "slug-taken") throw new ConflictError("SLUG_TAKEN", "The address is taken");

  return getAdminPost(id);
}

/** Takes the post off the site. Its rows and first publish date stay. */
export async function unpublishPost(id: string): Promise<AdminPost> {
  await findDraftOrThrow(id);
  if (!(await unpublishPostRow(id))) {
    throw new ConflictError("NOT_PUBLISHED", "The post is not on the site");
  }
  return getAdminPost(id);
}

/** The draft goes back to what is on the site (or was, if it was taken down). */
export async function discardPostChanges(input: {
  id: string;
  userId: string;
}): Promise<AdminPost> {
  await findDraftOrThrow(input.id);

  const published = await findPostRecord(input.id);
  if (!published) throw new ConflictError("NEVER_PUBLISHED", "The post has never been published");

  await restorePostDraft({ ...input, content: toPostDraftContent(published) });
  return getAdminPost(input.id);
}

export async function deletePost(id: string): Promise<void> {
  if (!(await deletePostDraft(id))) throw new NotFoundError("Post not found");
}
