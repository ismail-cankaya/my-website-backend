# `docker/postgres/create-test-database.sql`

> **Özet:** Docker'daki PostgreSQL ilk kez açılırken çalışan tek satırlık SQL: entegrasyon testleri için `my_website_test` veritabanını oluşturur.

## Ne işe yarar?
Entegrasyon testleri her testten önce bütün tabloları boşaltır. Bunu geliştirme veritabanında yapsalar, seed ile doldurduğun içerik her test çalışmasında silinirdi. Ayrı bir veritabanı iki dünyayı ayırır.

## Nasıl çalışır?
Resmî PostgreSQL imajı, `/docker-entrypoint-initdb.d/` klasöründeki `.sql` dosyalarını veritabanı **ilk kez** oluşturulurken sırayla çalıştırır. `compose.yaml` bu klasörü oraya bağlar.

```sql
CREATE DATABASE my_website_test;
```
Sahibi `POSTGRES_USER` olur; bu yüzden aynı kullanıcı adı ve şifreyle iki veritabanına da bağlanılır. Tabloları bu dosya oluşturmaz: `test/integration/setup.ts` testlerden önce `prisma migrate deploy` çalıştırır.

## Kullanılan kavramlar
- **Test isolation (test yalıtımı):** Testlerin gerçek veriye ve birbirine dokunmaması.
- **Init script:** Bir servis ilk kurulduğunda bir kez çalışan hazırlık betiği.

## Bağlantılı dosyalar
- `compose.yaml`: betiği konteynere bağlar
- `.env.test.example`: bu veritabanının adresi
- `test/integration/testEnv.ts`: adı `_test` ile bitmeyen veritabanını reddeder

## Dikkat
- Volume zaten doluysa betik çalışmaz. Test veritabanı yoksa: `docker compose down -v` ve `npm run db:up` (yerel veri silinir).
