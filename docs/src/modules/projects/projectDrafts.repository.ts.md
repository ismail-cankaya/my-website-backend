# `src/modules/projects/projectDrafts.repository.ts`

> **Özet:** Proje taslaklarının veritabanı erişimi: listeleme, tek taslak, yeni taslak, kaydetme. Prisma yalnızca burada (ve `projects.repository.ts`'te) kullanılır.

## Ne işe yarar?
| Fonksiyon | Ne yapar |
|---|---|
| `findProjectDrafts` | Bütün projeler (taslaklar dahil), sitedeki sırayla |
| `findProjectDraft` | Tek taslak, yoksa `null` |
| `createProjectDraft` | Yeni taslak, listenin sonuna (`sortOrder` = en büyük + 1) |
| `saveProjectDraft` | Taslağı yalnızca `version` hâlâ aynıysa kaydeder |

## Kod üzerinden açıklama
```ts
export const projectDraftInclude = {
  updatedBy: { select: { id: true, name: true } },
  published: { select: { status: true, publishedAt: true } },
} satisfies Prisma.ProjectDraftInclude;
```
Her sorgu aynı şeyi yükler: son kaydeden admin (yalnızca `id` ve `name`; şifre özeti hiçbir zaman sorgudan çıkmaz, **least privilege**) ve yayın kopyasının durumu. `satisfies` nesnenin Prisma'nın beklediği şekle uyduğunu denetler ama tipini daraltmaz; `ProjectDraftRecord` tam olarak yüklenen alanları bilir.

```ts
const { _max } = await transaction.projectDraft.aggregate({ _max: { sortOrder: true } });
```
En büyük `sortOrder`'ı bulup bir fazlasını verir; liste boşsa `_max.sortOrder` `null`'dır, `?? 0` ile 1'den başlar. Okuma ve yazma aynı transaction içinde.

```ts
const { count } = await prisma.projectDraft.updateMany({
  where: { id, version },
  data: { content, version: { increment: 1 }, hasUnpublishedChanges: true, updatedById: userId },
});
return count === 1;
```
**Optimistic locking'in kalbi.** "Sürüm hâlâ 3 ise kaydet ve 4 yap" tek bir SQL `UPDATE … WHERE id = … AND version = 3` sorgusudur. Önce okuyup sonra yazsaydık, iki admin aynı anda okuyup ikisi de yazabilirdi (**race condition**). Tek sorguda veritabanı bunu imkânsız kılar: ikinci yazma `version = 3` satırını bulamaz ve `count` 0 döner. `update` değil `updateMany` kullanılır, çünkü `update` satır bulunamazsa hata fırlatır; burada "bulunamadı" beklenen bir sonuçtur.

## Kullanılan kavramlar
- **Repository Pattern**, **optimistic locking**, **race condition**, **least privilege**, **transaction**.

## Bağlantılı dosyalar
- `projects.admin.service.ts`: kullanan
- `projects.draft.mapper.ts`: `ProjectDraftRecord`'u panel yanıtına çevirir
