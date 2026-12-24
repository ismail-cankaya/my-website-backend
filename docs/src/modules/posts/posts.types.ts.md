# `src/modules/posts/posts.types.ts`

> **Özet:** Yazılar uçlarının dışarıya verdiği verinin şekilleri: listedeki yazı (`PostSummary`), tek yazı (`LocalizedPost`) ve sayfa bilgisi (`PageMeta`).

## Ne işe yarar?
Frontend'in `features/posts/types.ts` dosyasındaki sözleşmenin backend karşılığıdır (bkz. `projects.types.ts.md`). İki farkı vardır:

| Frontend | API | Neden |
|---|---|---|
| Her yazıda `body` | Listede `body` yok (`PostSummary`), tek yazıda var (`LocalizedPost`) | Liste bileşenleri gövdeyi kullanmıyor; 12 yazının gövdesi gereksiz yük olurdu |
| `readingMinutes` | Yok | Okuma süresi gövdeden hesaplanır; frontend bunu zaten yapıyor. Aynı mantık iki yerde tutulmaz |

## Kod üzerinden açıklama
```ts
export type PostTypeName = "blog" | "news";
```
Veritabanında türler `BLOG`/`NEWS` (Prisma enum'u), frontend'de küçük harfle `blog`/`news`. Dışarıya frontend'in adları çıkar.

```ts
publishedAt: string; // "2026-12-04"
```
Veritabanında tarih + saattir (`DateTime`); frontend yalnızca günü kullanır ve metin olarak bekler.

```ts
export type LocalizedPost = PostSummary & { body: unknown };
```
`&` (**intersection type**): `PostSummary`'nin bütün alanları + `body`. Gövde Tiptap JSON belgesidir; API onu olduğu gibi geçirir, içine bakmaz. İçeriğin doğrulanması yazılırken yapılır (Phase 5b). Bu yüzden tipi `unknown`'dır.

```ts
export type PageMeta = { page: number; pageSize: number; total: number };
```
Liste yanıtındaki `meta` alanı (`architecture.md` → yanıt biçimi). Toplam sayfa sayısı `Math.ceil(total / pageSize)` ile bulunur.

## Görsel (Phase 7b)
`image` varsa çizim yerine gösterilir; dosyalar `/api/v1/media/<id>.webp` ve `<id>-800.webp` adresindedir.

## Kullanılan kavramlar
- **DTO / API contract:** Dışarıya verilen şeklin ayrıca tanımlanması.
- **Intersection type:** İki tipin alanlarını birleştirmek.
- **Pagination (sayfalama):** Uzun listeyi parçalar hâlinde vermek.

## Bağlantılı dosyalar
- `posts.mapper.ts`: bu şekilleri üretir
- `my-website-frontend/src/features/posts/types.ts`: sözleşmenin frontend tarafı
