# `prisma/schema.prisma`

> **Özet:** Veritabanının modeli: hangi tablolar var, hangi sütunları taşıyorlar, birbirlerine nasıl bağlılar. Prisma bu dosyadan hem SQL migration'larını hem de tipli veritabanı istemcisini üretir.

## Ne işe yarar?
Projeler ve yazılar burada tanımlanır. Frontend'in veri sözleşmesinin (`features/projects/types.ts`, `features/posts/types.ts`) veritabanındaki karşılığıdır. Dosya değişince `npm run db:migrate` yeni bir migration üretir ve uygular.

## Tablolar
| Tablo | Ne tutar | Dile bağlı mı? |
|---|---|---|
| `Project` | Yıl, teknolojiler, öne çıkan mı, sıra, görsel, durum | Hayır |
| `ProjectTranslation` | Adres (`slug`), başlık, özet, problem/çözüm/sonuç… | Evet (`locale`) |
| `ProjectMetric` | Rakam: değer (`40`), biçim (`percent`), ondalık, sıra | Hayır |
| `ProjectMetricTranslation` | Rakamın açıklaması ("daha az toplantı süresi") | Evet |
| `Post` | Tür (`BLOG`/`NEWS`), kapak, durum, yayın tarihi | Hayır |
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

## Kullanılan kavramlar
- **Translation Table Pattern:** Dile bağlı alanlar ayrı bir `*Translation` tablosunda, dil başına bir satır.
- **Single Table Inheritance:** Benzer türlerin tek tabloda bir tür sütunuyla tutulması.
- **Referential integrity:** Yabancı anahtarlarla tablolar arası tutarlılığın veritabanınca korunması.
- **Index:** Sorguları hızlandıran, kitap sonundaki dizin benzeri yapı.

## Bağlantılı dosyalar
- `prisma/migrations/`: bu dosyadan üretilen SQL
- `prisma.config.ts`: Prisma ayarı
- `test/integration/schema.integration.test.ts`: kısıtların testleri
- `prisma/seed.ts`: bu tabloları doldurur

## Dikkat
- "Bir slug bütün dillerde tek kayda ait olmalı" kuralı tek bir kısıtla yazılamaz: bir yazının TR ve EN slug'ı aynı olabilir. Bu kural Phase 5b'de, kayıt yazılırken servis katmanında kontrol edilecek.
- Okuma uçları yalnızca `status = PUBLISHED`, `publishedAt` dolu ve her dilde çevirisi olan kayıtları gösterir (Phase 5a). Seed her şeyi `PUBLISHED` yazar.
- Migration dosyaları elle değiştirilmez. Şemayı değiştir, `npm run db:migrate` çalıştır.
