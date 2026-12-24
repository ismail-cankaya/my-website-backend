# `test/integration/resetDatabase.ts`

> **Özet:** Test veritabanındaki bütün içerik tablolarını boşaltan yardımcı fonksiyon. Her entegrasyon testi bununla temiz bir veritabanından başlar.

## Ne işe yarar?
Bir testin bıraktığı kayıt bir sonrakini etkilememeli. Örneğin "aynı slug iki kez yazılamaz" testi, önceki testten kalmış bir kayıt yüzünden yanlış nedenle geçebilir. Her testten önce `resetDatabase()` çağrılır (`beforeEach`).

## Kod üzerinden açıklama
```ts
await prisma.$executeRaw`TRUNCATE TABLE "ProjectDraft", "PostDraft", "Project", "Post", "User" CASCADE`;
```
- `TRUNCATE` tabloyu satır satır silmek yerine tek seferde boşaltır; `DELETE`'ten çok daha hızlıdır.
- `User` (admin hesapları) da boşaltılır: giriş testleri her seferinde kendi hesabını açar.
- `CASCADE`, bu tablolara yabancı anahtarla bağlı tabloları da boşaltır: yayın kopyaları, çeviriler, rakamlar, rakam çevirileri. Taslak tabloları (Phase 5b) listede açıkça durur; `Project` ve `Post` da CASCADE ile boşalırdı ama okuyan herkes hangi tabloların boşaldığını tek bakışta görsün. Yeni bir alt tablo eklense bile liste güncellemeye gerek kalmaz.
- Tablo adları çift tırnaklı: Prisma tabloları `Project` gibi büyük harfle oluşturur ve PostgreSQL tırnaksız adları küçük harfe çevirir.
- `$executeRaw` bir **tagged template**'tir. İçine `${...}` ile değer konsaydı Prisma onu güvenli bir parametreye çevirirdi; burada değişken yok, komut sabittir.

## Phase 7c
`ContactMessage` tablosu da boşaltılır.

## Phase 7e: profil
`Profile` tablosu da boşaltılır.

## Kullanılan kavramlar
- **Test isolation:** Her testin bağımsız, temiz bir durumdan başlaması.
- **Raw SQL:** ORM'in karşılamadığı (ya da yavaş kaldığı) işler için doğrudan SQL.

## Bağlantılı dosyalar
- `src/database/prisma.ts`: kullanılan istemci
- `test/integration/testEnv.ts`: bu fonksiyonun yalnızca `_test` veritabanında çalışmasını garanti eder
