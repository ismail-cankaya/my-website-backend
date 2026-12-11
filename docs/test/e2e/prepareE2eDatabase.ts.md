# `test/e2e/prepareE2eDatabase.ts`

> **Özet:** Admin panelinin uçtan uca testleri (frontend, `npm run test:e2e:admin`) için ayrı veritabanını hazırlar: son migration'a getirir, boşaltır, örnek içerikle doldurur ve testlerin gireceği admin hesabını açar. Komut: `npm run e2e:prepare` (`.env.e2e` ile).

## Ne işe yarar?
Panel testleri gerçek API ve gerçek veritabanıyla çalışır: proje oluşturur, yayınlar, siler. Bunu geliştirme verisine (`my_website`) ya da entegrasyon testlerinin veritabanına (`my_website_test`, her testte boşaltılır) yapamaz; kendi veritabanı vardır: **`my_website_e2e`**. Her test koşusu bu betikle temiz ve bilinen bir başlangıç hâline gelir.

## Nasıl çalışır? (adım adım)
1. **Koruma:** `DATABASE_URL`'deki veritabanı adı `_e2e` ile bitmiyorsa durur. Yanlışlıkla geliştirme veritabanını silmek imkânsız (`testEnv.ts`'teki `_test` korumasının eşi).
2. `E2E_ADMIN_EMAIL` ve `E2E_ADMIN_PASSWORD` okunur (eksikse durur).
3. `npx prisma migrate deploy`: tablolar en son şemaya getirilir. Alt süreç, `.env.e2e`'den gelen `DATABASE_URL`'i miras alır (`prisma.config.ts` kabuktaki değeri ezmez).
4. `resetDatabase()` (entegrasyon testlerinin yardımcısı): bütün tablolar boşaltılır.
5. `seedDatabase(prisma)`: örnek projeler ve yazılar (sitedeki sahte veriyle aynı).
6. `createAdmin(…)`: test admin'i.

`npm run e2e:serve` bunu çalıştırıp ardından API'yi `.env.e2e` ayarlarıyla (port 4100) açar; frontend'in Playwright ayarı bu komutu kullanır.

## Kullanılan kavramlar
- **Test fixture / known state:** her testin aynı başlangıç verisiyle çalışması.
- **Guard clause:** tehlikeli işten önce koşulu denetleyip durmak.

## Bağlantılı dosyalar
- `.env.e2e.example`, `package.json` (`e2e:prepare`, `e2e:serve`), `test/integration/resetDatabase.ts`, `prisma/seed-data/seedDatabase.ts`
- `docker/postgres/create-test-database.sql`: yeni Docker volume'larında `my_website_e2e`'yi de oluşturur. Var olan bir volume'da bir kez elle: `docker compose exec postgres createdb -U my_website my_website_e2e`

## Dikkat / sık yapılan hatalar
- `.env.e2e`'deki `FRONTEND_URL`, Playwright'ın siteyi açtığı adresle **birebir** aynı olmalı (`http://127.0.0.1:3200`); yoksa Origin kontrolü girişi `403` ile reddeder.
