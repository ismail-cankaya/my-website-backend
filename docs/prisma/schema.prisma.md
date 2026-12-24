# `prisma/schema.prisma`

> **Özet:** Veritabanının modeli: hangi tablolar var, hangi sütunları taşıyorlar, birbirlerine nasıl bağlılar. Prisma bu dosyadan hem SQL migration'larını hem de tipli veritabanı istemcisini üretir.

## Ne işe yarar?
Projeler ve yazılar burada tanımlanır. Frontend'in veri sözleşmesinin (`features/projects/types.ts`, `features/posts/types.ts`) veritabanındaki karşılığıdır. Dosya değişince `npm run db:migrate` yeni bir migration üretir ve uygular.

## Tablolar
| Tablo | Ne tutar | Dile bağlı mı? |
|---|---|---|
| `ProjectDraft` | Admin'in üzerinde çalıştığı kopya: içeriğin tamamı tek bir JSON (`content`), sürüm sayacı, sıra, son kaydeden | Hayır (JSON'un içinde iki dil de var) |
| `Project` | **Yayın kopyası:** yıl, teknolojiler, öne çıkan mı, sıra, görsel, durum | Hayır |
| `ProjectTranslation` | Adres (`slug`), başlık, özet, problem/çözüm/sonuç… | Evet (`locale`) |
| `ProjectMetric` | Rakam: değer (`40`), biçim (`percent`), ondalık, sıra | Hayır |
| `ProjectMetricTranslation` | Rakamın açıklaması ("daha az toplantı süresi") | Evet |
| `PostDraft` | Yazının taslağı (`ProjectDraft` ile aynı fikir, sırasız) | Hayır |
| `Post` | **Yayın kopyası:** tür (`BLOG`/`NEWS`), kapak, durum, yayın tarihi | Hayır |
| `PostTranslation` | Adres, başlık, özet, yazar, etiketler, gövde (Tiptap JSON) | Evet |
| `User` | Admin hesabı: e-posta, ad, şifre özeti, oturum sürümü (`tokenVersion`) | Hayır |

## Nasıl çalışır? (adım adım)
1. `generator client`: TypeScript istemcisi `src/generated/prisma/` klasörüne, ESM olarak üretilir.
2. `datasource db`: veritabanı türü PostgreSQL. Adres `prisma.config.ts`'ten gelir.
3. `enum`'lar sabit değer listeleridir; veritabanında da gerçek bir tür olarak oluşturulur, listede olmayan değer yazılamaz.
4. `model`'ler tablolardır.

## Kod üzerinden açıklama
```prisma
id String @id @default(uuid(7)) @db.Uuid
```
Kimlikler **UUID v7**: tahmin edilemez (adresten "kaç proje var" çıkmaz) ve zamana göre sıralıdır (indeks dostu). `@db.Uuid` veritabanında metin yerine 16 baytlık gerçek `uuid` türü kullanır.

```prisma
@@unique([projectId, locale]) // one translation per language
@@unique([locale, slug])      // an address belongs to one project in a language
```
**Bileşik benzersizlik kısıtı:** İki sütunun birlikte tekrar etmemesi. Bir projenin iki Türkçe çevirisi olamaz; Türkçede iki proje aynı `slug`'ı alamaz. Kural kodda değil veritabanında: hangi kod yazarsa yazsın kural çiğnenemez.

```prisma
project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
```
**Foreign key (yabancı anahtar):** `projectId` mutlaka var olan bir projeyi göstermeli. `onDelete: Cascade`: proje silinince çevirileri ve rakamları da silinir; sahipsiz kayıt kalmaz.

```prisma
model ProjectMetric {
  position  Int
  value     Float
  format    MetricFormat @default(number)
  @@unique([projectId, position])
}
```
**Karar 1 → A:** Rakam (`40`) tek yerde durur, yalnızca açıklaması çevrilir. TR'de 40, EN'de 45 yazılması gibi bir tutarsızlık imkânsızdır. `position` rakamların sırasıdır; bir projede aynı sıra iki kez olamaz.

```prisma
model Post {
  type PostType
  @@index([status, publishedAt])
}
```
Blog ve haber aynı tabloda, `type` ile ayrılır (**Single Table Inheritance**): iki tür aynı alanlara sahip. Bileşik **indeks**, Phase 5'teki "yayındaki yazılar, en yeni önce" sorgusunu bütün tabloyu taramadan yanıtlar.

```prisma
body Json // Tiptap document
```
Yazı gövdesi bir belge: tek parça okunur ve yazılır, bu yüzden JSON. Rakamlar ise ayrı tabloda, çünkü her biri tek tek doğrulanabilir alanlardan oluşur.

```prisma
model User {
  email        String @unique // always lower case
  passwordHash String         // argon2id; the plain password is never stored
  tokenVersion Int    @default(0)
```
Admin hesapları (Phase 5a). Şifrenin kendisi hiçbir yerde saklanmaz, yalnızca özeti. `tokenVersion` şifre değişince bir artar; oturum belirteçleri sürümü taşıdığı için eski şifreyle açılmış oturumlar eşleşmez ve düşer. Hesaplar `npm run admin:create` ile açılır.

```prisma
model ProjectDraft {
  content               Json
  version               Int     @default(1)
  hasUnpublishedChanges Boolean @default(true)
  published             Project?
}
model Project {
  id    String       @id @db.Uuid // the id of its draft
  draft ProjectDraft @relation(fields: [id], references: [id], onDelete: Cascade)
}
```
**Taslak ve yayın ayrı (Phase 5b, Karar 1 → B, Karar 2 → 1).** Admin kaydettiğinde yalnızca `ProjectDraft.content` değişir; site bundan etkilenmez. "Yayınla" denince içerik kontrol edilir ve `Project` ile çeviri/rakam tablolarına yazılır. Site yalnızca bu yayın tablolarını okur, bu yüzden taslak sitede yanlışlıkla görünemez.
- `content` bir **`jsonb`** sütunu: taslak yarım olabilir (boş başlık gibi), bunu ancak şeklini dayatmayan bir sütun taşıyabilir. Şekli kod (Zod) denetler.
- `Project.id` artık kendi kendine üretilmez; taslağının `id`'sidir ve aynı zamanda taslağa yabancı anahtardır (**shared primary key**, bire bir ilişki). "Bu yayının taslağı hangisi" sorusu için ek sütun gerekmez.
- `onDelete: Cascade`: taslak silinince yayın kopyası, çevirileri ve rakamları da silinir. İçerik tek bir silmeyle tamamen gider.
- `version`: her kayıtta bir artar. İki admin aynı taslağı aynı anda düzenlerse sonra kaydeden "çakışma" alır (**optimistic locking**, Phase 5b'nin servis katmanı).
- `updatedBy`: son kaydeden admin. Admin silinirse alan boşalır (`onDelete: SetNull`), taslak kalır.
- `ProjectDraft.sortOrder` sıralamanın asıl yeri; sıralama yayın beklemeden hem taslağa hem yayın kopyasına yazılır.

## Görseller (Phase 7b)
`Media` yüklenen dosyaların kaydıdır; dosyanın kendisi disktedir. `Project` ve `Post`'taki `image` JSON sütunu görselin kimliğini ve ölçüsünü tutar. `Project` ayrıca `repositoryUrl`, `liveUrl` ve `downloadUrl` taşır.

## Phase 7c: `ContactMessage`
İletişim formundan gelen mesajlar. `locale` yanıtın hangi dilde yazılacağını, `isRead` okunup okunmadığını söyler.

## Phase 7e: profil
`Profile` tablosu: tek satır, içerik JSON, sürüm numaralı.

## Kullanılan kavramlar
- **Translation Table Pattern:** Dile bağlı alanlar ayrı bir `*Translation` tablosunda, dil başına bir satır.
- **Single Table Inheritance:** Benzer türlerin tek tabloda bir tür sütunuyla tutulması.
- **Referential integrity:** Yabancı anahtarlarla tablolar arası tutarlılığın veritabanınca korunması.
- **Index:** Sorguları hızlandıran, kitap sonundaki dizin benzeri yapı.
- **Draft / Publish:** İçeriğin üzerinde çalışılan ve yayında olan iki hâlinin ayrı tutulması (WordPress, Strapi gibi içerik yönetim sistemlerinde yaygın).
- **Shared primary key:** Bire bir ilişkide ikinci tablonun birincil anahtarının birincinin anahtarı olması.

## Bağlantılı dosyalar
- `prisma/migrations/`: bu dosyadan üretilen SQL
- `prisma.config.ts`: Prisma ayarı
- `test/integration/schema.integration.test.ts`: kısıtların testleri
- `prisma/seed.ts`: bu tabloları doldurur

## Dikkat
- "Bir slug bütün dillerde tek kayda ait olmalı" kuralı tek bir kısıtla yazılamaz: bir yazının TR ve EN slug'ı aynı olabilir. Bu kural yayınlarken servis katmanında kontrol edilir (Phase 5b). Taslaktaki slug'lar JSON'un içinde olduğu için veritabanı onları hiç denetlemez.
- Okuma uçları yalnızca `status = PUBLISHED`, `publishedAt` dolu ve her dilde çevirisi olan kayıtları gösterir (Phase 5a). Seed her şeyi `PUBLISHED` yazar.
- Migration dosyaları normalde elle değiştirilmez: şemayı değiştir, `npm run db:migrate` çalıştır. **Tek istisna** `…_add_drafts` migration'ıdır: `prisma migrate dev --create-only` ile üretildi, sonra içine elle bir **geri doldurma** (back-fill) bölümü eklendi. Var olan her proje ve yazı için, yayın satırlarından `jsonb_build_object` ile bir taslak üretir; yoksa yeni yabancı anahtar (`Project.id` → `ProjectDraft.id`) eski satırlarda karşılık bulamaz ve migration başarısız olurdu. Bir kez uygulanmış bir migration bir daha değiştirilmez.
