# `src/modules/posts/posts.controller.ts`

> **Özet:** Yazılar uçlarının HTTP tarafı: doğrulanmış parametreleri okur, service'i çağırır, yanıtı yazar.

## Ne işe yarar?
`projects.controller.ts` ile aynı düzen (bkz. onun rehberi). Tek farkı liste yanıtındaki sayfa bilgisidir:

```ts
response.json({ data: posts, meta });
```
```json
{ "data": [ … ], "meta": { "page": 1, "pageSize": 12, "total": 8 } }
```
`architecture.md`'deki liste yanıt biçimidir: veri `data`'da, sayfa bilgisi `meta`'da.

## Kullanılan kavramlar
- **Thin controller:** Mantık service'te, controller yalnızca HTTP.

## Bağlantılı dosyalar
- `posts.routes.ts`, `posts.service.ts`, `src/shared/middleware/validate.ts`
