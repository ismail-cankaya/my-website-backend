# `src/modules/projects/projects.admin.routes.ts`

> **Özet:** `/api/v1/admin/projects` altındaki uçlar ve her birinin doğrulaması.

## Ne işe yarar?
| Uç | Ne yapar |
|---|---|
| `GET /` | Bütün projeler (taslaklar dahil), özet |
| `POST /` | Yeni taslak (`201`) |
| `GET /:id` | Tek taslak, içeriğiyle |
| `PUT /:id` | Taslağı kaydet (`version` ile) |

## Kod üzerinden açıklama
```ts
projectsAdminRouter.put("/:id", validate({ params: idParamsSchema, body: saveProjectBodySchema }), updateProject);
```
`:id` bir UUID olmalı (`idParamsSchema`), gövde kaydetme şemasına uymalı. İkisi birlikte denetlenir; hatalar tek `400` yanıtında listelenir.

Oturum burada denetlenmez: `admin.router.ts` bunu bütün admin uçları için bir kez yapar.

## Bağlantılı dosyalar
- `src/modules/admin.router.ts`: bu router'ı `/projects`'e bağlar
- `projects.admin.controller.ts`, `projects.admin.schema.ts`, `src/shared/id.ts`
