# `src/modules/posts/posts.admin.schema.ts`

> **Özet:** Admin yazı uçlarının istek şemaları: liste sorgusu (tür, durum, sayfa), yeni taslak ve kaydetme (`version` + `content`).

## Kod üzerinden açıklama
```ts
export const listAdminPostsQuerySchema = z.object({
  type: z.enum(["blog", "news"]).optional(),
  status: z.enum(["draft", "published", "unpublished"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
});
```
Sorgu değerleri metindir; `z.coerce.number()` `"2"`'yi `2` yapar, `"abc"`, `0`, `2.5` reddedilir. Sayfa boyu en çok 50 (`MAX_PAGE_SIZE`, herkese açık listeyle aynı sınır); `pageSize=51` → `400`. Varsayılan 20: panel tablosu için.

```ts
export const createPostBodySchema = z.object({ content: postDraftContentSchema });
```
Tür (`blog` / `news`) içeriğin bir parçasıdır: panel "yeni blog yazısı" ya da "yeni haber" düğmesine göre doldurur, sonradan değiştirilebilir.

## Bağlantılı dosyalar
- `posts.draft.schema.ts`: `postDraftContentSchema`
- `posts.schema.ts`: `MAX_PAGE_SIZE`
- `posts.admin.routes.ts`, `posts.admin.controller.ts`
