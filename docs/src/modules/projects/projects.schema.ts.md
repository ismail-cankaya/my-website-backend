# `src/modules/projects/projects.schema.ts`

> **Özet:** Projeler uçlarına gelen isteklerin Zod şemaları: hangi sorgu parametreleri ve adres parçaları kabul edilir.

## Ne işe yarar?
Route'lar bu şemaları `validate(...)` middleware'ine verir. Kurala uymayan istek controller'a hiç ulaşmaz, `400 VALIDATION_ERROR` ile döner.

| Şema | Uç | Kural |
|---|---|---|
| `listProjectsQuerySchema` | `GET /projects` | `locale` zorunlu (`tr`/`en`), `featured` isteğe bağlı (`true`/`false`) |
| `projectParamsSchema` | `GET /projects/:slug` | `slug`: `slugSchema` (1–200 karakter, kontrol karakteri yok) |
| `projectQuerySchema` | `GET /projects/:slug` | `locale` zorunlu |

## Kod üzerinden açıklama
```ts
featured: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
```
Adresteki her değer metindir. `z.coerce.boolean()` kullanılmaz: JavaScript'te boş olmayan her metin "doğru" sayılır, yani `"false"` bile `true` olurdu. Bunun yerine yalnızca iki metin kabul edilir ve açıkça çevrilir; `featured=yes` gibi bir değer 400 alır.

```ts
slug: slugSchema,
```
Slug kuralı `src/shared/slug.ts`'ten gelir; `posts` modülü de aynısını kullanır. Üst sınır çok uzun adresleri, kontrol karakteri yasağı da PostgreSQL'in reddedeceği NUL karakterini (`%00`) veritabanına gitmeden durdurur.

## Kullanılan kavramlar
- **Validation at the Boundary:** İstek sisteme girerken bir kez denetlenir.
- **Schema (şema):** Verinin beklenen şeklinin kod olarak tanımı.

## Bağlantılı dosyalar
- `src/shared/locale.ts`: `localeSchema`
- `src/shared/middleware/validate.ts`: şemaları çalıştıran middleware
- `projects.routes.ts`, `projects.controller.ts`: kullananlar

## Dikkat
- Controller değeri okurken route'taki şemanın **aynısını** `getValidated`'a verir.
