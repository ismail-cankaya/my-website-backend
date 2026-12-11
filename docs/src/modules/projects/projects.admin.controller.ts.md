# `src/modules/projects/projects.admin.controller.ts`

> **Özet:** Admin proje uçlarının HTTP katmanı: doğrulanmış girdiyi okur, giriş yapmış admin'i alır, servisi çağırır, yanıtı yazar.

## Kod üzerinden açıklama
```ts
const { version, content } = getValidated(response, "body", saveProjectBodySchema);
const user = getAuthenticatedUser(response);
const project = await saveProject({ id, version, content, userId: user.id });
```
Girdi `validate` middleware'inde doğrulanmıştır; controller onu tipli olarak okur. Kimin kaydettiği oturumdan gelir (`getAuthenticatedUser`), istekten değil: kimse başkası adına kaydedemez.

```ts
response.status(201).json({ data: project });
```
Yeni kaynak oluşturulunca HTTP `201 Created`.

```ts
await deleteProject(id);
response.status(204).end();
```
Silme ve sıralama yanıtında gövde yok: `204 No Content`. Yayınla, kaldır ve değişiklikleri at ise projenin yeni hâlini döner; panel ekranı ek bir istek atmadan günceller.

## Kullanılan kavramlar
- **Thin controller**, **HTTP 201 / 204**.

## Bağlantılı dosyalar
- `projects.admin.routes.ts`, `projects.admin.service.ts`, `src/modules/auth/requireAuth.ts`
