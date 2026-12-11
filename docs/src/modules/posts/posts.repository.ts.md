# `src/modules/posts/posts.repository.ts`

> **Özet:** Yazılar için veritabanı sorguları: sayfalı liste (gövdesiz) ve slug ile tek yazı (gövdeli).

## Ne işe yarar?
Projeler repository'siyle aynı düzendedir (bkz. `projects.repository.ts.md`): "yayında" tanımı tek sabitte (`publishedWhere`: `PUBLISHED` + tarihi dolu + her dilde çevirisi var), Prisma yalnızca burada.

## Kod üzerinden açıklama
```ts
const summaryInclude = { translations: { omit: { body: true } } } satisfies Prisma.PostInclude;
```
`omit`: çevirilerin `body` sütunu hiç okunmaz. Gövde yazının en ağır kısmıdır; listede kullanılmadığı için veritabanından da gelmez. `PostSummaryRecord` tipinde `body` yoktur; mapper yanlışlıkla ona erişemez.

```ts
const newestFirst = [{ publishedAt: "desc" }, { id: "desc" }] …;
```
**Kararlı sıralama (stable ordering):** Aynı gün yayınlanmış iki yazının sırası yalnızca tarihe göre belirsizdir; veritabanı her istekte farklı sırada verebilir. O zaman bir yazı 1. sayfada da 2. sayfada da görünebilir ya da hiç görünmeyebilir. İkinci ölçüt olarak `id` eklenir; UUID v7 zamana göre büyüdüğü için sonradan eklenen önce gelir.

```ts
const [records, total] = await prisma.$transaction([
  prisma.post.findMany({ where, include: summaryInclude, orderBy: newestFirst, skip, take }),
  prisma.post.count({ where }),
]);
```
**Offset pagination:** `skip` kadar kaydı atla, `take` kadarını al. Sayfa ve toplam sayı aynı `where` ile ve tek **transaction** içinde okunur; arada bir yazı yayınlansa bile ikisi birbiriyle tutarlıdır.

```ts
where: { ...publishedWhere, type },
```
`type` verilmemişse `undefined`'dır ve Prisma onu yok sayar: blog ve haberler birlikte gelir.

**Admin tarafı (Phase 5b):**
- `findPostRecord(id)`: yayın satırlarını durumdan bağımsız okur. "Değişiklikleri at" bunlardan taslağı geri üretir.
- `findPostSlugOwners({ slugs, exceptId })`: verilen slug'lardan birini herhangi bir dilde kullanan **başka** yazıların çevirileri. Blog ve haber **aynı adres uzayını** paylaşır: site bir yazıyı türüne bakmadan slug'ıyla bulur (`findPublishedPostBySlug`), bu yüzden bir haber bir blog yazısının slug'ını alamaz.

## Kullanılan kavramlar
- **Repository Pattern**, **offset pagination**, **stable ordering**, **transaction**.
- **Projection:** Yalnızca gereken sütunları okumak (`omit`).

## Bağlantılı dosyalar
- `posts.service.ts`: çağıran
- `posts.mapper.ts`: `PostSummaryRecord`/`PostRecord`'u dış şekle çevirir

## Dikkat
- Offset sayfalama çok büyük tablolarda yavaşlar (veritabanı atlanan satırları yine de okur). Bir şirket blogu için sorun değildir; on binlerce yazıda **cursor pagination**'a geçilir.
