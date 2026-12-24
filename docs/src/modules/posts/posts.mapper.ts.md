# `src/modules/posts/posts.mapper.ts`

> **Özet:** Veritabanındaki yazı satırını frontend sözleşmesine çeviren saf fonksiyonlar; tür adları (`BLOG` ↔ `blog`) da burada.

## Ne işe yarar?
`projects.mapper.ts` ile aynı görevdir (bkz. onun rehberi). Ek olarak:
- `POST_TYPE_NAMES` / `POST_TYPES`: veritabanı ile frontend arasındaki tür adları **tek bir yerde**. Service, sorgudaki `type=news`'i `toPostType` ile `NEWS`'e çevirir; `toPostTypeName` ters yöndür (`NEWS` → `"news"`, Phase 5b'de yayın satırlarından taslak üretirken).
- Tarih biçimi (`Date` → `"2026-12-04"`) `src/shared/date.ts`'teki `toIsoDate` ile yapılır (Phase 5b'de oraya taşındı; admin taslak durumu da kullanıyor).

## Kod üzerinden açıklama
```ts
const POST_TYPE_NAMES: Record<PostType, PostTypeName> = { BLOG: "blog", NEWS: "news" };
```
`Record<PostType, …>` tipi, Prisma enum'undaki **her** değerin karşılığının yazılmasını zorunlu kılar. Şemaya yeni bir tür eklenince burası derleme hatası verir; unutulamaz.

```ts
export function toLocalizedPost(record: PostRecord, locale: Locale): LocalizedPost {
  return { ...toPostSummary(record, locale), body: pickTranslation(record, locale).body };
}
```
Tek yazı, liste özetinin aynısı + gövde. Özeti üreten kod tekrar yazılmaz (**DRY**).

```ts
type TranslationOf<Record extends PostSummaryRecord> = Record["translations"][number];
```
`pickTranslation` hem gövdesiz hem gövdeli kayıtla çalışır ve hangisi verilirse onun çevirisini döner: gövdeli kayıttan alınan çeviride `body` vardır. Tip, verilen kaydın çeviri dizisinin eleman tipidir (**indexed access type**).

Eksik çeviri ya da boş `publishedAt` gelirse hata fırlatılır; repository ikisini de süzdüğü için bu yalnızca bozuk veride olur (500 + log).

## Görsel (Phase 7b)
Yanıta `image` (`{ id, width, height }` ya da `null`) ve `imageAlt` eklenir.

## Kullanılan kavramlar
- **Mapper**, **pure function**, **DRY (Don't Repeat Yourself)**, **indexed access type**.

## Bağlantılı dosyalar
- `posts.repository.ts`, `posts.types.ts`, `posts.mapper.test.ts`
