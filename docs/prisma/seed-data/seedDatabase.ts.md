# `prisma/seed-data/seedDatabase.ts`

> **Özet:** Örnek içeriği (4 proje, 6 yazı, TR + EN) veritabanına yazan fonksiyon. Önce bütün içeriği siler, sonra yeniden yazar; bu yüzden kaç kez çalıştırılırsa çalıştırılsın sonuç aynıdır.

## Ne işe yarar?
Frontend bugün içeriği kendi sahte verisinden okuyor. Phase 7'de API'ye geçtiğinde aynı içeriği göstermesi için veritabanında da aynı içerik olmalı. `npm run db:seed` bu fonksiyonu çalıştırır; entegrasyon testleri de doğrudan çağırır.

## Nasıl çalışır? (adım adım)
1. Bir **transaction** (işlem bloğu) açılır.
2. Bütün projeler ve yazılar silinir. Veritabanındaki `ON DELETE CASCADE` çevirileri ve rakamları da siler.
3. Her proje, frontend biçiminden Prisma'nın beklediği biçime çevrilip yazılır (`toProjectData`).
4. Her yazı aynı şekilde yazılır (`toPostData`).
5. Tablolardaki gerçek kayıt sayıları sayılıp `{ projects, posts }` olarak döndürülür.

## Biçim dönüşümü (frontend → veritabanı)
| Frontend | Veritabanı |
|---|---|
| `id: "task-tracker"` | Kullanılmaz; veritabanı kendi UUID'sini üretir |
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
const POST_TYPES = { blog: "BLOG", news: "NEWS" } as const;
```
Frontend küçük harf, veritabanı enum'u büyük harf kullanıyor. Dönüşüm bir tabloyla yapılır: okunur ve yanlış değer derleme hatası verir.

## Kullanılan kavramlar
- **Seed:** Veritabanını başlangıç ya da örnek veriyle doldurmak.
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
