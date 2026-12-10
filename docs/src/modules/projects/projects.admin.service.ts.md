# `src/modules/projects/projects.admin.service.ts`

> **Özet:** Admin proje işlerinin kuralları: listele, oku, oluştur, kaydet. Kaydetmek siteyi değiştirmez; yalnızca taslak değişir.

## Ne işe yarar?
Controller'dan gelen isteği repository işlemlerine çevirir ve kuralları uygular: bulunamayan proje `404`, eski sürümle kaydetme `409 EDIT_CONFLICT`.

## Kod üzerinden açıklama
```ts
const isSaved = await saveProjectDraft(input);
if (!isSaved) {
  if (!(await findProjectDraft(input.id))) throw new NotFoundError("Project not found");
  throw new ConflictError("EDIT_CONFLICT", "Someone else saved this project; reload it");
}
```
Repository yalnızca "yazıldı / yazılmadı" der. Yazılmadıysa iki neden olabilir ve admin'e farklı şey söylenmeli: proje silinmiş (`404`) ya da başkası önce kaydetmiş (`409`). Neden ancak yazma başarısız olduktan sonra aranır; başarılı kayıtta fazladan sorgu yapılmaz.

```ts
return getAdminProject(input.id);
```
Kayıttan sonra taslak yeniden okunur: yanıt yeni `version`'ı, `updatedAt`'i ve `updatedBy`'ı taşır. Panel bir sonraki kayıtta bu sürümü gönderir.

## Kullanılan kavramlar
- **Service layer**, **optimistic locking**, **HTTP 404 / 409**.

## Bağlantılı dosyalar
- `projectDrafts.repository.ts`, `projects.draft.mapper.ts`, `projects.admin.controller.ts`
