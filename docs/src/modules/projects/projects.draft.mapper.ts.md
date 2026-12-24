# `src/modules/projects/projects.draft.mapper.ts`

> **Özet:** Proje taslağı ile yayın satırları arasındaki çeviriler ve admin paneline giden yanıtlar. `toProjectRows`: taslak → yayın satırları. `toProjectDraftContent`: yayın satırları → taslak. `toAdminProject` / `toAdminProjectSummary`: panelin gördüğü şekil.

## Ne işe yarar?
Taslak tek bir JSON belgesidir; yayın ise dört tabloya dağılır (`Project`, `ProjectTranslation`, `ProjectMetric`, `ProjectMetricTranslation`). "Yayınla" birinciden ikinciye, "değişiklikleri at" ikinciden birinciye çevirir. Çeviriler saf fonksiyonlardır: veritabanı olmadan test edilir (**mapper**).

## Nasıl çalışır? (adım adım)
| Taslak (`content`) | Yayın satırları |
|---|---|
| `year`, `technologies`, `isFeatured`, `visual` | `Project` sütunları |
| `translations.tr`, `translations.en` | iki `ProjectTranslation` satırı (`locale`) |
| `metrics[i]` | bir `ProjectMetric` satırı, `position = i + 1` |
| `metrics[i].label.tr/en` | iki `ProjectMetricTranslation` satırı |

## Kod üzerinden açıklama
```ts
export function toProjectRows(content: PublishableProject): ProjectRows
```
Parametre tipi `PublishableProject`'tir, `ProjectDraftContent` değil: yalnızca sıkı kontrolden geçmiş (yılı, görseli dolu) bir taslak yayın satırına çevrilebilir. TypeScript, kontrol edilmemiş taslağın buraya verilmesine izin vermez (**type-driven design**).

```ts
translations: { create: LOCALES.map((locale) => ({ locale, label: metric.label[locale] })) },
```
Rakamın etiketleri Prisma'nın **iç içe oluşturma** biçiminde: rakam satırı yazılırken etiket satırları da yazılır.

```ts
if (!row) return EMPTY_TRANSLATION;
```
Yayın satırlarında bir dil eksikse (5a öncesinden kalma yarım veri) taslağa boş metin olarak gelir. Taslak yine açılır ve tamamlanabilir; hata vermek admin'i kilitlerdi.

```ts
export function readProjectDraftContent(content: unknown): ProjectDraftContent {
  return projectDraftContentSchema.parse(content);
}
```
Veritabanı `content`'i sıradan JSON olarak verir (`unknown`). Şekli burada bir kez denetlenir; bozuksa `parse` hata fırlatır ve istek `500` ile biter, log'a yazılır. Bu bir programcı hatasıdır (yanlış şekilde yazılmış taslak), kullanıcının hatası değil.

```ts
return { ...toDraftState(record), sortOrder: record.sortOrder, content: readProjectDraftContent(record.content) };
```
Durum bilgisi (`status`, `version`, `updatedBy`…) projeler ve yazılar için ortak (`src/shared/drafts.ts`); bu dosya yalnızca projeye özgü alanları ekler. Liste özeti içeriğin tamamını değil, iki dilin başlığını taşır.

## Görsel (Phase 7b)
Görsel, yayın satırına `image` JSON sütunu olarak yazılır (`Prisma.DbNull` = boş). Çizim seçilmemişse yedek bir çizim yazılır, çünkü `visual` sütunu boş olamaz.

## Kullanılan kavramlar
- **Mapper / DTO**, **pure function**, **type-driven design**, **nested create**.

## Bağlantılı dosyalar
- `projects.draft.schema.ts`: taslağın şekli
- `projects.repository.ts`: `ProjectRecord` (yayın satırları)
- `projectDrafts.repository.ts`: `ProjectDraftRecord` (taslak satırı)
- `projects.admin.types.ts`: yanıt tipleri
