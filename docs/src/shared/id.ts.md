# `src/shared/id.ts`

> **Özet:** Admin adreslerindeki `:id` parametresinin şeması: bir UUID olmalı.

## Ne işe yarar?
`/admin/projects/abc` gibi bir adres veritabanına ulaşırsa PostgreSQL "bu bir UUID değil" hatası verir ve istek `500` ile biterdi. Şema bunu baştan `400 VALIDATION_ERROR` yapar. Projeler ve yazılar aynı kuralı kullanır.

## Kod üzerinden açıklama
```ts
export const idParamsSchema = z.object({ id: z.uuid() });
```
`z.uuid()` metnin UUID biçiminde olduğunu denetler (`0193a000-0000-7000-8000-000000000001`).

## Kullanılan kavramlar
- **Validation at the boundary**.

## Bağlantılı dosyalar
- `src/modules/*/…admin.routes.ts`: kullananlar (Phase 5b)
