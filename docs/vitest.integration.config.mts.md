# `vitest.integration.config.mts`

> **Özet:** Entegrasyon testlerinin ayarı. Bu testler gerçek HTTP istekleri ve gerçek bir veritabanıyla (`my_website_test`) çalışır. Komut: `npm run test:integration`.

## Ne işe yarar?
Birim testleri hızlıdır ama veritabanını taklit eder. Şema kısıtlarının, seed'in ve health ucunun gerçekten çalıştığını yalnızca gerçek bir veritabanı gösterir. Bu yüzden bu testlerin ayrı bir ayarı ve ayrı bir komutu var; veritabanı açık değilken `npm test` yine çalışır.

## Nasıl çalışır? (adım adım)
1. `loadTestEnv()` `.env.test`'i okur; dosya yoksa ya da veritabanı adı `_test` ile bitmiyorsa durur.
2. `include` yalnızca `test/integration/**/*.integration.test.ts` dosyalarını alır.
3. `globalSetup` testlerden önce bir kez çalışır: test veritabanına migration'ları uygular.
4. `fileParallelism: false` dosyaları sırayla çalıştırır.

## Kod üzerinden açıklama
```ts
fileParallelism: false,
```
Vitest normalde test dosyalarını aynı anda çalıştırır. Bizim dosyalarımız aynı veritabanını her testten önce boşaltıyor: iki dosya aynı anda çalışırsa biri ötekinin verisini silebilir ve testler rastgele düşer (**flaky test**). Sırayla çalışmak biraz yavaş ama güvenilir.

## Kullanılan kavramlar
- **Integration test (entegrasyon testi):** Birden fazla parçanın (Express, Prisma, PostgreSQL) birlikte çalışmasını test etmek.
- **Test pyramid:** Az sayıda, daha yavaş ama daha gerçekçi test.
- **Flaky test:** Kod değişmediği hâlde bazen geçip bazen düşen test.

## Bağlantılı dosyalar
- `test/integration/testEnv.ts`: `.env.test`'i okur ve korur
- `test/integration/setup.ts`: migration'ları uygular
- `vitest.config.mts`: birim testlerinin ayarı
