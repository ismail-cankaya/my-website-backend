# `src/modules/posts/posts.schema.ts`

> **Özet:** Yazılar uçlarına gelen isteklerin Zod şemaları; sayfalama kuralları burada.

## Ne işe yarar?
| Parametre | Kural | Örnek hata |
|---|---|---|
| `locale` | zorunlu, `tr`/`en` | `locale=de` → 400 |
| `type` | isteğe bağlı, `blog`/`news` | `type=video` → 400 |
| `page` | tam sayı, en az 1, varsayılan 1 | `page=0`, `page=-1`, `page=abc` → 400 |
| `pageSize` | tam sayı, 1–50, varsayılan 12 | `pageSize=0`, `pageSize=2.5`, `pageSize=51` → 400 |
| `slug` (adres) | `slugSchema`: 1–200 karakter, kontrol karakteri yok (`src/shared/slug.ts`) | 201 karakter, `a%00b` → 400 |

## Kod üzerinden açıklama
```ts
page: z.coerce.number().int().min(1).default(1),
```
Okuma sırası: adresten gelen metni sayıya çevir (`coerce`), tam sayı mı bak, en az 1 mi bak; parametre hiç yoksa 1 kullan. `"abc"` sayıya çevrilince `NaN` olur ve reddedilir. Bu kurallar olmasaydı `page=0` veritabanına `skip: -12` olarak gider ve 500 hatasıyla biterdi.

```ts
pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(12),
```
Üst sınır, tek istekle bütün veritabanının çekilmesini önler. Frontend bütün yazıların adresine ihtiyaç duyarsa (sayfaları önceden üretmek için) sayfa sayfa ister.

## Kullanılan kavramlar
- **Validation at the Boundary**, **coercion (tip dönüştürme)**, **default value (varsayılan değer)**.

## Bağlantılı dosyalar
- `src/shared/middleware/validate.ts`, `posts.routes.ts`, `posts.controller.ts`
