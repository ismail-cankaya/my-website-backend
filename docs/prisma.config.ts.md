# `prisma.config.ts`

> **Özet:** Prisma komut satırı aracının (CLI) ayarı: şema dosyası nerede, migration'lar nereye yazılır, veritabanının adresi ne, seed hangi komutla çalışır.

## Ne işe yarar?
`npx prisma migrate dev`, `prisma generate`, `prisma db seed`, `prisma studio` gibi komutlar önce bu dosyayı okur. Prisma 7'den itibaren veritabanı adresi şema dosyasında değil burada durur.

## Nasıl çalışır? (adım adım)
1. `.env` dosyası varsa ortam değişkenlerine yüklenir. Prisma 7 bunu artık kendisi yapmıyor.
2. `defineConfig` ayar nesnesini tipli hâle getirir; yanlış yazılmış bir anahtarı editör işaretler.
3. `env("DATABASE_URL")` değişkeni okur; yoksa açık bir hata verir.

## Kod üzerinden açıklama
```ts
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}
```
`process.loadEnvFile` Node.js'in yerleşik özelliğidir (ek paket gerekmez). Önemli bir davranışı var: ortamda **zaten tanımlı** bir değişkeni ezmez. Entegrasyon testleri `DATABASE_URL`'i test veritabanına ayarlayıp `prisma migrate deploy` çalıştırdığında `.env`'deki geliştirme adresi devreye girmez. `existsSync` kontrolü, `.env` olmayan ortamlarda (CI, canlı sunucu) hata vermemesi içindir.

```ts
migrations: {
  path: "prisma/migrations",
  seed: "tsx prisma/seed.ts",
},
```
`npm run db:seed` → `prisma db seed` → bu komut. `tsx`, TypeScript dosyasını derlemeden çalıştırır.

## Kullanılan kavramlar
- **ORM (Object-Relational Mapping):** Veritabanı tablolarıyla kodda nesneler gibi çalışmak.
- **Migration:** Şemadaki her değişikliğin sıralı bir SQL dosyası olarak saklanması; veritabanının "git geçmişi".
- **Configuration as code:** Ayarların tipli bir kod dosyasında durması.

## Bağlantılı dosyalar
- `prisma/schema.prisma`: veri modeli
- `prisma/migrations/`: Prisma'nın ürettiği SQL (elle düzenlenmez)
- `prisma/seed.ts`: seed komutunun çalıştırdığı dosya
- `.env.example`: `DATABASE_URL`

## Dikkat
- `prisma migrate dev` Prisma 7'de istemciyi artık kendiliğinden üretmez. Bu yüzden `npm run db:migrate` arkasından `prisma generate` de çalıştırır.
