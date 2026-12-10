# `src/modules/projects/projects.routes.ts`

> **Özet:** Projeler modülünün adresleri: `GET /` (liste) ve `GET /:slug` (tek proje). Her adreste önce doğrulama, sonra controller çalışır.

## Ne işe yarar?
| Adres (dışarıdan) | Middleware sırası |
|---|---|
| `GET /api/v1/projects?locale=tr[&featured=true]` | `validate({ query })` → `showProjects` |
| `GET /api/v1/projects/:slug?locale=tr` | `validate({ params, query })` → `showProject` |

Adresler göreli yazılır; `/api/v1/projects` önekini `src/modules/router.ts` ekler.

## Kod üzerinden açıklama
```ts
projectsRouter.get("/", validate({ query: listProjectsQuerySchema }), showProjects);
```
Express aynı adrese birden fazla fonksiyon verilmesine izin verir; sırayla çalışırlar (**Middleware Pattern**). `validate` hata fırlatırsa `showProjects` hiç çalışmaz.

Bu uçlar herkese açıktır, giriş gerektirmez; yalnızca yayındaki projeler döner (bkz. `projects.repository.ts`).

## Kullanılan kavramlar
- **Routing:** Adres + HTTP metodu → çalışacak fonksiyon eşlemesi.
- **REST:** Kaynak (`/projects`) ve kaynağın bir öğesi (`/projects/:slug`).

## Bağlantılı dosyalar
- `src/modules/router.ts`: bu yönlendiriciyi `/projects` altına bağlar
- `projects.schema.ts`, `projects.controller.ts`
