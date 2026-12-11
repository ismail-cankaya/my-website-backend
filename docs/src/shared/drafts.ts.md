# `src/shared/drafts.ts`

> **Özet:** Proje ve yazı taslaklarının ortak parçaları: üç durum (`draft`, `published`, `unpublished`), panelin gördüğü durum bilgisi (`DraftState`) ve "yayınla" isteğinin gövde şeması.

## Ne işe yarar?
Phase 5b'de her içeriğin bir taslağı var; yayın kopyası ayrı duruyor (`prisma/schema.prisma`). Panel her içerik için aynı soruları sorar: hiç yayınlandı mı, şu an sitede mi, yayınlanmamış değişiklik var mı, son kim kaydetti? Projelerde ve yazılarda cevap aynı şekilde hesaplanır; kod iki modülde tekrar yazılmasın diye burada.

## Nasıl çalışır? (adım adım)
| Yayın kopyası | `status` |
|---|---|
| yok | `draft` (hiç yayınlanmadı) |
| var, `PUBLISHED` | `published` |
| var, `DRAFT` | `unpublished` (yayından kaldırıldı) |

## Kod üzerinden açıklama
```ts
export type DraftStateRecord = { …; published: { status: ContentStatus; publishedAt: Date | null } | null };
```
Fonksiyonun ihtiyaç duyduğu alanlar, Prisma'nın üreteceği tipten bağımsız olarak yazılmıştır. Proje taslağı da yazı taslağı da bu şekle uyar (**structural typing**): TypeScript'te bir nesnenin tipi adına değil alanlarına bakar.

```ts
publishedAt: publishedAt ? toIsoDate(publishedAt) : null,
updatedAt: record.updatedAt.toISOString(),
```
Yayın tarihi sitedeki gibi gün olarak (`"2026-12-04"`); son kayıt zamanı tam saatiyle (panel "2 dakika önce" diyebilsin).

```ts
export const publishBodySchema = z.object({ version: z.number().int().min(1) });
```
Yayınlarken admin baktığı sürümü yollar. Arada başkası kaydettiyse sürüm değişmiştir ve yayın reddedilir (`409 EDIT_CONFLICT`): admin görmediği bir içeriği yayınlamaz (**optimistic locking**).

```ts
export function toSlugClashes(slugs, owners, noun): ErrorDetail[]
```
Yayınlamadan önce slug çakışmalarını hata ayrıntısına çevirir; projeler ve yazılar aynı kuralı paylaşır. Bir slug **tek bir içeriğe** aittir, dili ne olursa olsun: site dil değiştirirken içeriği öteki dilin slug'ından da bulur. Her çakışma için:
- `path`: **bu** içeriğin sorunlu alanı (`translations.tr.slug`); panel o alanı kırmızı yapar.
- `message`: öteki içeriğin o slug'ı hangi dilde kullandığı (`Used by another post (en)`).

Bir içerik kendi iki dilinde aynı slug'ı kullanabilir (`crm` / `crm`): `owners` yalnızca **başka** içeriklerin çevirileridir. `flatMap` her dil için bulduğu çakışma listelerini tek listede birleştirir.

## Kullanılan kavramlar
- **DTO**, **structural typing**, **optimistic locking**, **DRY** (iki modülün ortak kuralı tek yerde).

## Bağlantılı dosyalar
- `src/shared/date.ts`: `toIsoDate`
- `src/modules/projects/projects.draft.mapper.ts`, `src/modules/posts/posts.draft.mapper.ts`: kullananlar (Phase 5b)
- `src/modules/projects/projects.admin.service.ts`, `src/modules/posts/posts.admin.service.ts`: `toSlugClashes`
