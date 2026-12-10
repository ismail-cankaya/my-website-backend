# `src/modules/posts/posts.routes.ts`

> **Özet:** Yazılar modülünün adresleri: `GET /` (sayfalı liste) ve `GET /:slug` (tek yazı). Herkese açık, yalnızca okuma.

## Ne işe yarar?
| Adres (dışarıdan) | Middleware sırası |
|---|---|
| `GET /api/v1/posts?locale=tr[&type=blog][&page=1][&pageSize=12]` | `validate({ query })` → `showPosts` |
| `GET /api/v1/posts/:slug?locale=tr` | `validate({ params, query })` → `showPost` |

Blog yazıları ve haberler aynı uçlardan gelir (**Single Table Inheritance**: tek tablo, `type` sütunu); `type` parametresi süzer.

## Kullanılan kavramlar
- **Routing**, **Middleware Pattern**, **REST**.

## Bağlantılı dosyalar
- `src/modules/router.ts`: `/posts` altına bağlar
- `posts.schema.ts`, `posts.controller.ts`
