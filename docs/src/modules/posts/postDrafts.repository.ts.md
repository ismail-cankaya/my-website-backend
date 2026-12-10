# `src/modules/posts/postDrafts.repository.ts`

> **Özet:** Yazı taslaklarının veritabanı erişimi. Şimdilik yalnızca her sorgunun ne yükleyeceği (`postDraftInclude`) ve kayıt tipi (`PostDraftRecord`); sorgular Phase 5b'nin sonraki adımında eklenir.

## Kod üzerinden açıklama
```ts
export const postDraftInclude = {
  updatedBy: { select: { id: true, name: true } },
  published: { select: { status: true, publishedAt: true } },
} satisfies Prisma.PostDraftInclude;
```
Son kaydeden admin (yalnızca `id` ve `name`; şifre özeti hiçbir zaman sorgudan çıkmaz, **least privilege**) ve yayın kopyasının durumu. Proje taslaklarındakiyle aynı (`projectDrafts.repository.ts`).

```ts
export type PostDraftRecord = Prisma.PostDraftGetPayload<{ include: typeof postDraftInclude }>;
```
Prisma, `include` nesnesinden dönen kaydın tam tipini üretir. Tip burada, sorgunun yanında durur: sorgu değişirse tip de değişir.

## Kullanılan kavramlar
- **Repository Pattern**, **least privilege**, **type inference**.

## Bağlantılı dosyalar
- `posts.draft.mapper.ts`: `PostDraftRecord`'u panel yanıtına çevirir
