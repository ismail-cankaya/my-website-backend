# `src/modules/projects/projectDrafts.repository.ts`

> **Özet:** Proje taslaklarının veritabanı erişimi: listeleme, tek taslak, yeni taslak, kaydetme, yayınlama (yayın satırlarını yazma), yayından kaldırma, değişiklikleri atma, silme, sıralama. Prisma yalnızca burada (ve `projects.repository.ts`'te) kullanılır.

## Ne işe yarar?
| Fonksiyon | Ne yapar |
|---|---|
| `findProjectDrafts` | Bütün projeler (taslaklar dahil), sitedeki sırayla |
| `findProjectDraft` | Tek taslak, yoksa `null` |
| `createProjectDraft` | Yeni taslak, listenin sonuna (`sortOrder` = en büyük + 1) |
| `saveProjectDraft` | Taslağı yalnızca `version` hâlâ aynıysa kaydeder |
| `writePublishedProject` | Yayın satırlarını taslaktan yazar, tek transaction'da; `"published"`, `"edit-conflict"` ya da `"slug-taken"` döner |
| `unpublishProjectRow` | Yayındaki satırı `DRAFT` yapar (satırlar durur) |
| `restoreProjectDraft` | Taslağa yayındaki içeriği geri yazar ("değişiklikleri at") |
| `deleteProjectDraft` | Taslağı siler; yayın kopyası cascade ile gider |
| `reorderProjectDrafts` | Taslağa ve yayın kopyasına aynı anda yeni sıra |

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

```ts
await prisma.$transaction((transaction) => writeRows(transaction, input));
```
**Yayınlama bir transaction'dır.** İçinde sırasıyla: taslak hâlâ `version`'da mı (değilse `StaleVersion` fırlatılır ve her şey geri alınır), eski çeviriler ve rakamlar silinir, proje satırı yazılır (`upsert`: yoksa oluştur, varsa güncelle), yeni çeviriler ve rakamlar eklenir. Herhangi bir adım hata verirse önceki adımlar da geri alınır (**rollback**); site hiçbir zaman yarım bir proje görmez.

```ts
publishedAt: existing?.publishedAt ?? new Date(),
```
İlk yayında tarih "şimdi"; sonraki yayınlarda ilk tarih korunur. Düzeltme yapılınca projenin tarihi kaymaz.

```ts
create: { ...columns, draft: { connect: { id } } },
```
Yayın satırının `id`'si taslağın `id`'sidir. `connect`, Prisma'ya "bu satırı var olan taslağa bağla" der; `id` buradan gelir.

```ts
class StaleVersion extends Error {}
…
if (error instanceof StaleVersion) return "edit-conflict";
if (isUniqueViolation(error)) return "slug-taken";
```
Transaction'ı geri almanın yolu içinden hata fırlatmaktır. Bu dosyaya özel `StaleVersion` sınıfı yalnızca bu amaçla var ve dışarı çıkmaz. Veritabanının benzersizlik kuralı (`P2002`, aynı dilde aynı slug) da burada yakalanır: Prisma'nın hata sınıfları servis katmanına sızmaz, servis yalnızca anlamlı bir sonuç görür. Servis slug'ları önceden kontrol eder, ama iki admin aynı anda aynı slug'ı yayınlarsa bu son güvencedir.

```ts
for (const [index, id] of ids.entries()) { … }
```
Sıralama: her proje listedeki yerini alır (`index + 1`), hem taslakta hem varsa yayın satırında. Hepsi tek transaction'da: sıra yarım kalmaz.

## Kullanılan kavramlar
- **Repository Pattern**, **optimistic locking**, **race condition**, **least privilege**, **transaction / rollback**, **upsert**.

## Bağlantılı dosyalar
- `projects.admin.service.ts`: kullanan
- `projects.draft.mapper.ts`: `ProjectDraftRecord`'u panel yanıtına çevirir
