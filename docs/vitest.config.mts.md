# `vitest.config.mts`

> **Özet:** Birim testlerinin (unit test) ayarı. Hangi dosyaların test olduğunu ve testler çalışırken hangi ortam değişkenlerinin geçerli olduğunu söyler.

## Ne işe yarar?
`npm test` bu ayarla çalışır. Yalnızca `src/` altındaki `*.test.ts` dosyalarını bulur. Bu testler veritabanına bağlanmaz, bu yüzden saniyenin altında biter. Veritabanı isteyen testler ayrı bir ayarla çalışır: `vitest.integration.config.mts` (`npm run test:integration`).

## Nasıl çalışır? (adım adım)
1. Ortam `node`: tarayıcı taklidi (jsdom) yok, çünkü backend tarayıcıda çalışmaz.
2. `include` yalnızca `src/**/*.test.ts` dosyalarını alır. `test/integration/*.integration.test.ts` dosyaları bu kalıba uymaz, birim testlerine karışmaz.
3. `env`, test başlamadan önce `process.env`'e geçerli değerler koyar.

## Kod üzerinden açıklama
```ts
env: {
  NODE_ENV: "test",
  LOG_LEVEL: "silent",
  DATABASE_URL: "postgresql://test:test@localhost:5434/unit_tests_do_not_connect",
  FRONTEND_URL: "http://localhost:3000",
  JWT_SECRET: "unit-test-secret-that-is-at-least-32-characters",
},
```
`src/config/env.ts` içe aktarıldığı anda ortamı doğrular ve hatalıysa hata fırlatır (**Fail Fast**). Testlerde bu kontrolün geçmesi için geçerli birer değer gerekir. `DATABASE_URL`'deki veritabanı adı bilerek "bağlanma" diyor: birim testi gerçekten bağlanmaya çalışırsa hata hemen anlaşılır. `LOG_LEVEL: "silent"` test çıktısını log satırlarıyla doldurmaz. `JWT_SECRET` yalnızca testlerde belirteç imzalamak içindir; gerçek bir anahtar değildir.

## Kullanılan kavramlar
- **Unit test (birim testi):** Tek bir fonksiyonu veya modülü, dış dünyadan (veritabanı, ağ) yalıtarak test etmek.
- **Test pyramid:** Çok sayıda hızlı birim testi, daha az sayıda yavaş entegrasyon testi.

## Bağlantılı dosyalar
- `vitest.integration.config.mts`: gerçek veritabanıyla çalışan testlerin ayarı
- `src/config/env.ts`: test ortamının geçmesi gereken doğrulama
