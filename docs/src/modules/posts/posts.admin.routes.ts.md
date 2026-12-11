# `src/modules/posts/posts.admin.routes.ts`

> **Özet:** `/api/v1/admin/posts` altındaki uçlar ve her birinin doğrulaması.

## Ne işe yarar?
| Uç | Ne yapar |
|---|---|
| `GET /?type=&status=&page=&pageSize=` | Taslaklar dahil bütün yazılar, süzülmüş ve sayfalı |
| `POST /` | Yeni taslak (`201`) |
| `GET /:id` | Tek taslak, içeriğiyle |
| `PUT /:id` | Taslağı kaydet (`version` ile) |
| `DELETE /:id` | Sil, `204` |
| `POST /:id/publish` | Yayınla (`{ version }`) |
| `POST /:id/unpublish` | Yayından kaldır |
| `POST /:id/discard` | Değişiklikleri at |

## Kod üzerinden açıklama
```ts
postsAdminRouter.get("/", validate({ query: listAdminPostsQuerySchema }), showAdminPosts);
```
Sorgu da gövde gibi doğrulanır: `pageSize=51` ya da `status=x` controller'a hiç ulaşmaz, `400 VALIDATION_ERROR` döner.

Yazılarda sıralama ucu yoktur (yazılar tarihe göre dizilir). Oturum burada denetlenmez: `admin.router.ts` bunu bütün admin uçları için bir kez yapar; gövde sınırı (1 MB) da oradadır.

## Bağlantılı dosyalar
- `src/modules/admin.router.ts`: bu router'ı `/posts`'a bağlar
- `posts.admin.controller.ts`, `posts.admin.schema.ts`, `src/shared/id.ts`, `src/shared/drafts.ts` (`publishBodySchema`)
