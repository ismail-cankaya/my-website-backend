# `src/modules/posts/posts.draft.mapper.ts`

> **Özet:** Yazı taslağı ile yayın satırları arasındaki dönüşümler ve admin paneline giden yanıtlar.

## Ne işe yarar?
| Fonksiyon | Yön |
|---|---|
| `toPostRows` | Yayınlanabilir taslak → `Post` + `PostTranslation` satırları (yayınlarken) |
| `toPostDraftContent` | Yayın satırları → taslak ("değişiklikleri at") |
| `readPostDraftContent` | Veritabanından okunan `jsonb` → tipli taslak; bozuksa hata |
| `toAdminPost` | Taslak kaydı → panelin tek yazı yanıtı (durum + içerik) |
| `toAdminPostSummary` | Taslak kaydı → liste satırı (durum, tür, iki başlık; içerik yok) |

## Kod üzerinden açıklama
```ts
post: { type: toPostType(content.type), cover: content.cover },
translations: LOCALES.map((locale) => ({ locale, ...content.translations[locale] })),
```
Taslakta tür küçük harfle (`"news"`), veritabanında enum olarak (`NEWS`) tutulur. Çeviri `posts.mapper.ts`'teki tek eşleme tablosuyla yapılır. Her dil bir çeviri satırı olur; gövde Tiptap JSON'u olarak aynen yazılır.

```ts
if (!row) return EMPTY_TRANSLATION;
```
Yayın satırlarında bir dil eksikse (örneğin elle silinmişse) taslakta o dil boş metin ve boş gövde olur: taslak yine açılır, admin eksiği doldurur.

```ts
body: richTextSchema.parse(row.body),
```
`body` sütunu veritabanı için düz JSON'dur; TypeScript içini bilmez. Şemadan geçirmek ona tipini geri verir ve bozuk bir gövdeyi hemen fark ettirir.

```ts
export function readPostDraftContent(content: unknown): PostDraftContent {
  return postDraftContentSchema.parse(content);
}
```
Kayıtlı bir taslak şemaya uymuyorsa bu bir hatadır (biri veritabanını elle değiştirmiş ya da şema uyumsuz değişmiş). `parse` hata fırlatır; istek `500` ile biter ve log'a düşer. Bozuk veriyi panele göndermekten iyidir.

## Görsel (Phase 7b)
Görsel, yayın satırına `image` JSON sütunu olarak yazılır (`Prisma.DbNull` = boş). Çizim seçilmemişse yedek bir çizim yazılır, çünkü `cover` sütunu boş olamaz.

## Kullanılan kavramlar
- **Mapper Pattern**, **round trip** (taslak → satırlar → taslak aynı kalır), **runtime validation**.

## Bağlantılı dosyalar
- `posts.draft.schema.ts`, `posts.mapper.ts` (`toPostType`, `toPostTypeName`)
- `src/shared/drafts.ts`: `toDraftState`
- `postDrafts.repository.ts`: `PostDraftRecord`
