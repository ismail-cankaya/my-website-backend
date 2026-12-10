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

## Kullanılan kavramlar
- **DTO**, **structural typing**, **optimistic locking**.

## Bağlantılı dosyalar
- `src/shared/date.ts`: `toIsoDate`
- `src/modules/projects/projects.draft.mapper.ts`, `src/modules/posts/posts.draft.mapper.ts`: kullananlar (Phase 5b)
