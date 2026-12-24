# `src/modules/projects/projects.draft.schema.ts`

> **Özet:** Proje taslağının iki Zod şeması. `projectDraftContentSchema` (gevşek): taslak kaydedilirken; metinler boş olabilir. `projectPublishSchema` (sıkı): yayınlanırken; her şey dolu olmalı.

## Ne işe yarar?
Taslak veritabanında tek bir JSON sütununda durur (`ProjectDraft.content`); veritabanı içine ne yazıldığını denetlemez. Şekli bu dosya belirler. İki ayrı kontrol vardır, çünkü iki ayrı soru sorulur:
- **Kaydederken:** "Bu bir proje formu mu?" Tipler doğru mu, metinler çok uzun mu? Yarım iş kaydedilebilir.
- **Yayınlarken:** "Bu proje sitede gösterilebilir mi?" Yıl, görsel, iki dilde bütün metinler ve geçerli slug'lar var mı?

## Nasıl çalışır? (adım adım)
| Alan | Taslakta | Yayında |
|---|---|---|
| `year` | sayı ya da `null` | 1900–2100 arası tam sayı |
| `visual` | görsel adı ya da `null` | görsel adı |
| metinler | `""` olabilir | boşluk dışında en az bir karakter |
| `slug` | herhangi bir metin | `küçük-harf-rakam-tire` (`publishedSlugSchema`) |
| `metrics[].value` | sayı ya da `null` | sayı |
| uzunluk sınırları | ikisinde de aynı (`MAX`) | |

## Kod üzerinden açıklama
```ts
function draftText(max: number) { return z.string().max(max); }
function requiredText(max: number) { return z.string().trim().min(1, "Required").max(max); }
```
İki şema aynı alan listesini paylaşır; yalnızca metin kuralı değişir. `translationSchema(text, slug)` alan listesini bir kez yazar ve kuralı parametre olarak alır (**DRY**, **higher-order function**). `trim()` hem denetler hem çıktıyı kırpar: `"  Görev  "` yayına `"Görev"` olarak çıkar; `"   "` kırpılınca boş kalır ve reddedilir.

```ts
const MAX = { slug: 200, title: 200, … longText: 5000 } as const;
```
Sınırların amacı kötüye kullanımı durdurmak (dev metinlerle veritabanını doldurmak); içerik kararı değildir. Hepsi tek tabloda görünür.

```ts
metrics: z.array(z.object({ value, format, decimals, label: z.object({ tr, en }) })).max(MAX_METRICS)
```
Rakam bir kez tutulur, yalnızca etiketi iki dilde (Phase 4, Karar 1 → A ile aynı). Bir projede en çok 6 rakam.

Hata yolları içerik köküne görelidir: `translations.en.title`. Panel bunu doğrudan forma bağlar ("İngilizce başlık zorunlu").

## Görsel (Phase 7b)
`image` yüklenen görseldir, `visual` hazır çizimdir. Yayınlamak için ikisinden biri yeter. Bu kural `when: () => true` ile öteki alanlar hatalıyken de çalışır; eksiklerin tamamı bir kerede görünür. `imageAlt` isteğe bağlıdır. `links` (kaynak kod, canlı site, indirme) boş ya da tam bir `https://` adresi olabilir.

## Kullanılan kavramlar
- **Schema validation**, **DRY**, **higher-order function**, **progressive validation** (aynı veriye farklı aşamalarda farklı sıkılıkta kontrol).

## Bağlantılı dosyalar
- `projects.draft.mapper.ts`: bu şekli yayın satırlarına çevirir
- `projects.admin.schema.ts`: istek gövdelerinde kullanır
- `src/shared/slug.ts`: `publishedSlugSchema`
- `prisma/migrations/…_add_drafts/migration.sql`, `prisma/seed-data/seedDatabase.ts`: aynı şekli üretir

## Dikkat
- Şekil değişirse veritabanında duran taslaklar eski şekilde kalır ve okunurken hata verir (`readProjectDraftContent`). Şekil değişikliği, taslakları güncelleyen bir migration ister.
