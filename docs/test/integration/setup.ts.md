# `test/integration/setup.ts`

> **Özet:** Entegrasyon testlerinden önce bir kez çalışır ve test veritabanını en son migration'a getirir (`prisma migrate deploy`).

## Ne işe yarar?
Şema değiştiğinde test veritabanının tabloları eskide kalırsa testler anlamsız hatalarla düşer. Bu dosya her test çalışmasından önce tabloları güncel şemaya getirir; elle bir şey yapmaya gerek kalmaz.

## Nasıl çalışır? (adım adım)
1. Vitest bu dosyayı `globalSetup` olarak, bütün test dosyalarından önce çalıştırır.
2. `.env.test`'teki ayarlar mevcut ortamla birleştirilir; `DATABASE_URL` test veritabanını gösterir.
3. `npx prisma migrate deploy` uygulanmamış migration'ları sırayla uygular. Hiç yoksa hiçbir şey yapmaz.

## Kod üzerinden açıklama
```ts
execSync("npx prisma migrate deploy", {
  env: { ...process.env, ...loadTestEnv() },
  stdio: "inherit",
});
```
`execSync` bir komutu çalıştırır ve bitene kadar bekler. `stdio: "inherit"` komutun çıktısını test çıktısına aktarır; migration hatası olursa görünür. Komut başarısız olursa `execSync` hata fırlatır ve testler başlamaz.

`migrate deploy` ile `migrate dev` farkı: `dev` şemadan **yeni** migration üretebilir ve veritabanını sıfırlamayı önerebilir; `deploy` yalnızca var olanları uygular. Testlerde ve canlıda her zaman `deploy` kullanılır.

## Kullanılan kavramlar
- **Global setup:** Bütün testlerden önce bir kez çalışan hazırlık.
- **Idempotent işlem:** `migrate deploy` kaç kez çalışırsa çalışsın sonuç aynıdır.

## Bağlantılı dosyalar
- `vitest.integration.config.mts`: bu dosyayı `globalSetup` olarak tanımlar
- `test/integration/testEnv.ts`: test ayarları
- `prisma/migrations/`: uygulanan SQL
