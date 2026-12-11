# `prisma/seed-data/seedDatabase.ts`

> **Özet:** Örnek içeriği (4 proje, 6 yazı, TR + EN) veritabanına yazan fonksiyon. Önce bütün içeriği siler, sonra yeniden yazar; bu yüzden kaç kez çalıştırılırsa çalıştırılsın sonuç aynıdır.

## Ne işe yarar?
Frontend bugün içeriği kendi sahte verisinden okuyor. Phase 7'de API'ye geçtiğinde aynı içeriği göstermesi için veritabanında da aynı içerik olmalı. `npm run db:seed` bu fonksiyonu çalıştırır; entegrasyon testleri de doğrudan çağırır.

## Nasıl çalışır? (adım adım)
1. Bir **transaction** (işlem bloğu) açılır.
2. Bütün taslaklar silinir. Veritabanındaki `ON DELETE CASCADE` yayın kopyalarını, çevirileri ve rakamları da siler.
3. Her proje, frontend biçiminden Prisma'nın beklediği biçime çevrilip yazılır (`toProjectData`): **taslağı ve yayın kopyası birlikte**, tek bir iç içe oluşturmayla (Phase 5b).
4. Her yazı aynı şekilde yazılır (`toPostData`).
5. Tablolardaki gerçek kayıt sayıları sayılıp `{ projects, posts }` olarak döndürülür.

## Biçim dönüşümü (frontend → veritabanı)
| Frontend | Veritabanı |
|---|---|
| `id: "task-tracker"` | Kullanılmaz; taslak kendi UUID'sini alır, yayın kopyası aynı UUID'yi paylaşır |
| bütün içerik | Ayrıca taslağın `content` JSON'u (`toProjectDraftContent`, `toPostDraftContent`) |
| `order` | `sortOrder` |
| `translations.tr`, `translations.en` | İki `ProjectTranslation` satırı (`locale`) |
| `translations.tr.metrics[i].value/format/decimals` | Bir `ProjectMetric` satırı (`position = i + 1`) |
| her dildeki `metrics[i].label` | İki `ProjectMetricTranslation` satırı |
| `type: "blog"` | `type: "BLOG"` |
| `publishedAt: "2026-12-04"` | `DateTime` |
| (projede tarih yok) | `publishedAt` = `year`'ın 1 Ocak'ı |
| (durum yok) | `status: "PUBLISHED"` |

## Kod üzerinden açıklama
```ts
return client.$transaction(async (transaction) => { ... }, { timeout: 30_000 });
```
**Transaction:** İçindeki bütün işlemler ya hep birlikte kalıcı olur ya da hiçbiri olmaz. Yazılardan biri hata verirse silinen eski içerik geri gelir; veritabanı yarı dolu kalmaz. İçeride `client` değil `transaction` kullanılır, yoksa işlemler bloğun dışında kalırdı. Varsayılan süre sınırı 5 saniye; ilk çalıştırmada güvenli olsun diye 30 saniye.

```ts
if (tr.metrics.length !== en.metrics.length) {
  throw new Error(`Project ${project.id}: tr and en list a different number of metrics`);
}
```
**Karar 1 → A:** Rakam tek bir satırda durur ve değeri Türkçe veriden alınır; her dil yalnızca açıklamayı (`label`) verir. İki dilde rakam sayısı farklıysa hangi açıklamanın hangi rakama ait olduğu bilinemez. Bu durumda sessizce yanlış veri yazmak yerine hata fırlatılır (**Fail Fast**).

```ts
draft: { create: { ...toDraftData(toProjectDraftContent(project)), sortOrder: project.order } },
```
**Taslak (Phase 5b):** Her yayın satırının bir taslağı olmak zorunda (`Project.id` taslağın `id`'sine yabancı anahtar). Prisma'nın **iç içe oluşturma** (nested create) özelliği önce taslağı yazar, sonra yayın satırını aynı `id` ile. Örnek içerik zaten yayında olduğu için taslak `version: 1`, `hasUnpublishedChanges: false` ile yazılır: "bekleyen değişiklik yok".

Taslağın şekli `src/modules/*/…draft.schema.ts`'teki şemalarla aynıdır. Projelerde fark: frontend'de rakamlar her dilin içinde (`translations.tr.metrics`), taslakta ise rakam bir kez ve etiketi iki dilde (`metrics[i].label.tr/en`). `toTranslationText` çevirinin rakamsız metin alanlarını tek tek seçer; hem yayın satırı (`toProjectTranslationRow`) hem taslak aynı listeyi kullanır, alan listesi tek yerde durur (**DRY**).

Seed, "yayınla" ucunu kullanmaz: o uç yayın tarihini "şimdi" koyar, örnek içeriğin ise kendi tarihleri var. Bunun yerine taslak ve yayın kopyası aynı veriden birlikte yazılır; `seed.integration.test.ts` ikisinin eşleştiğini denetler.

```ts
const POST_TYPES = { blog: "BLOG", news: "NEWS" } as const;
```
Frontend küçük harf, veritabanı enum'u büyük harf kullanıyor. Dönüşüm bir tabloyla yapılır: okunur ve yanlış değer derleme hatası verir.

## Kullanılan kavramlar
- **Seed:** Veritabanını başlangıç ya da örnek veriyle doldurmak.
- **Nested create (iç içe oluşturma):** Prisma'da ilişkili kayıtları tek bir `create` çağrısıyla birlikte yazmak.
- **Idempotency:** Aynı işlemin kaç kez yapılırsa yapılsın aynı sonucu vermesi ("sil, sonra yaz").
- **Transaction (ACID):** Birden fazla işlemin tek bir bütün gibi davranması.
- **Mapper / data transformation:** Bir veri biçimini diğerine çeviren küçük fonksiyonlar (`toProjectData`, `toPostData`).
- **Dependency injection:** Fonksiyon istemciyi kendisi oluşturmaz, parametre olarak alır (`client`). Testler aynı fonksiyona test veritabanının istemcisini verir.

## Bağlantılı dosyalar
- `prisma/seed.ts`: `npm run db:seed`'in çalıştırdığı giriş dosyası
- `projects.ts`, `posts.ts`: yazılan içerik
- `types.ts`: içeriğin biçimi
- `test/integration/seed.integration.test.ts`: testleri

## Dikkat
- Bu fonksiyon veritabanındaki **bütün** proje ve yazıları siler. Phase 6'da admin panelinden gerçek içerik girilmeye başlandığında seed yalnızca geliştirme ortamında çalıştırılmalı.
- Prisma'nın kural istisnası: veritabanına yalnızca `*.repository.ts` dosyaları dokunur; seed tek istisnadır (`architecture.md`).
