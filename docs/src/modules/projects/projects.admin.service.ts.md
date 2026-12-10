# `src/modules/projects/projects.admin.service.ts`

> **Özet:** Admin proje işlerinin kuralları: listele, oku, oluştur, kaydet, yayınla, yayından kaldır, değişiklikleri at, sil, sırala. Kaydetmek siteyi değiştirmez; site yalnızca yayınlayınca değişir.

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

### Yayınlama
```ts
const draft = await findDraftOrThrow(id);
if (draft.version !== version) throw editConflict();
const project = parsePublishable(readProjectDraftContent(draft.content));
await assertSlugsAreFree(id, project);
const outcome = await writePublishedProject({ … });
```
Sıra bilinçli:
1. Proje yoksa `404`.
2. Admin'in gördüğü sürüm eskiyse `409 EDIT_CONFLICT`: admin görmediği bir içeriği yayınlamaz. İçerik kontrolünden önce, çünkü eski bir içeriğin eksiklerini bildirmenin anlamı yok.
3. Sıkı kontrol (`projectPublishSchema`): eksikler `400 VALIDATION_ERROR` ve `details` ile döner (`translations.en.title`).
4. Slug kontrolü: başka bir proje bu slug'ı **herhangi bir dilde** kullanıyorsa `409 SLUG_TAKEN`. Veritabanı yalnızca "aynı dilde aynı slug"u engelleyebilir; "TR slug'ım başka projenin EN slug'ı" durumunu bu kontrol yakalar.
5. Yazma, tek transaction'da (repository).

```ts
const owners = await findSlugOwners({ slugs: [tr.slug, en.slug], exceptId: id });
const clashes = toSlugClashes({ tr: tr.slug, en: en.slug }, owners, "project");
```
Veritabanından bu slug'ları kullanan **başka** projelerin çevirileri gelir (`exceptId` projenin kendisini aramadan çıkarır), hata ayrıntısı yazılarla ortak `toSlugClashes` ile kurulur (`src/shared/drafts.ts`). Hata, bu projenin sorunlu alanını gösterir ve öteki projenin o slug'ı hangi dilde kullandığını söyler.

### Öteki işler
| Fonksiyon | Kural |
|---|---|
| `unpublishProject` | Proje yoksa `404`; zaten sitede değilse `409 NOT_PUBLISHED` |
| `discardProjectChanges` | Proje yoksa `404`; hiç yayınlanmadıysa `409 NEVER_PUBLISHED` (dönülecek hâl yok); varsa yayın satırları taslağa geri yazılır, `version` artar |
| `deleteProject` | Yoksa `404`. Onay sorusu panelin işi (Phase 6) |
| `reorderProjects` | `ids` her projeyi **tam bir kez** içermeli (eksik, fazla, tekrar → `400`); doğruysa sıra hemen uygulanır, yayın beklemez |

```ts
const isEveryProjectOnce = sent.size === ids.length && sent.size === known.size && ids.every((id) => known.has(id));
```
Üç koşul: tekrar yok (`Set` tekrarı atar; boyutu listeyle aynıysa tekrar yoktur), sayı tutuyor, her id gerçekten var. Üçü birlikte "aynı küme" demektir.

## Kullanılan kavramlar
- **Service layer**, **optimistic locking**, **HTTP 404 / 409**, **guard clause** (koşul sağlanmıyorsa hemen hata fırlatıp çıkmak), **Set**.

## Bağlantılı dosyalar
- `projectDrafts.repository.ts`, `projects.repository.ts` (`findProjectRecord`, `findSlugOwners`), `projects.draft.mapper.ts`, `projects.draft.schema.ts`, `projects.admin.controller.ts`
