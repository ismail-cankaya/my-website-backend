# `compose.yaml`

> **Özet:** Yerel geliştirme için PostgreSQL veritabanını Docker'da çalıştıran tarif. `npm run db:up` tek komutla veritabanını açar ve hazır olana kadar bekler.

## Ne işe yarar?
PostgreSQL'i bilgisayara kurmak yerine bir **konteynerde** çalıştırırız. Herkes aynı sürümü (18) aynı ayarlarla kullanır; projeyi silmek istersen konteyneri silmek yeter, bilgisayarda iz kalmaz.

İçinde iki veritabanı olur:
- `my_website`: geliştirme sırasında kullanılan, seed ile doldurulan veritabanı.
- `my_website_test`: entegrasyon testlerinin her testte boşalttığı veritabanı.

## Nasıl çalışır? (adım adım)
1. `docker compose up -d --wait` (`npm run db:up`) `postgres:18-alpine` imajını indirir (ilk seferde) ve konteyneri başlatır. `-d` arka planda çalıştırır, `--wait` sağlık kontrolü "healthy" olana kadar bekler.
2. Kullanıcı adı ve şifre `.env`'den okunur (Compose `.env`'i kendiliğinden okur).
3. Veri `postgres-data` adlı **volume**'da durur; konteyner silinse de veri kalır.
4. Volume ilk kez boşken `docker/postgres/` klasöründeki SQL dosyaları çalışır ve test veritabanı oluşur.
5. `pg_isready` her 5 saniyede bir "veritabanı bağlantı kabul ediyor mu?" diye bakar.

## Kod üzerinden açıklama
```yaml
POSTGRES_USER: ${POSTGRES_USER:?Set POSTGRES_USER in .env}
```
`${...:?mesaj}`: değişken yoksa Compose hiç başlamaz ve mesajı yazar (**Fail Fast**, `env.ts` ile aynı fikir).

```yaml
ports:
  - "127.0.0.1:5434:5432"
```
Biçim `bilgisayar-adresi:bilgisayar-portu:konteyner-portu`. Konteynerin içinde PostgreSQL standart portta (5432) çalışır; dışarıdan 5434 ile ulaşılır. Çünkü 5432 çoğu zaman bilgisayara doğrudan kurulmuş başka bir PostgreSQL tarafından kullanılır (bu bilgisayarda da öyle). `127.0.0.1` veritabanını yalnızca bu bilgisayara açar; aynı ağdaki başka biri bağlanamaz.

```yaml
- postgres-data:/var/lib/postgresql
```
PostgreSQL 18 imajı veriyi `/var/lib/postgresql/18/...` altında tutar; volume üst klasöre bağlanır. İleride 19'a geçilirse veriler sürüm klasörleriyle ayrı kalır.

```yaml
test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d my_website"]
```
`$$` Compose'a "bunu sen doldurma, konteynere `$` olarak ver" der; değişkeni konteynerin içindeki kabuk okur.

## Kullanılan kavramlar
- **Container (konteyner):** Bir programı bağımlılıklarıyla birlikte, bilgisayardan yalıtılmış çalıştırmak.
- **Docker Compose:** Bir veya birden fazla konteyneri tek dosyada tanımlamak.
- **Volume:** Konteynerden bağımsız yaşayan kalıcı depolama.
- **Health check:** Servisin yalnızca "çalışıyor" değil "iş kabul ediyor" olduğunu kontrol etmek.

## Bağlantılı dosyalar
- `docker/postgres/create-test-database.sql`: test veritabanını oluşturur
- `.env.example`: kullanıcı, şifre ve `DATABASE_URL` (port 5434)
- `prisma.config.ts`: Prisma'nın bu veritabanına bağlandığı adres

## Dikkat
- Init betiği yalnızca volume **boşken** çalışır. Şifreyi sonradan değiştirmek ya da betiği yeniden çalıştırmak için volume silinmelidir: `docker compose down -v` (bütün yerel veri gider).
- Bu dosya yalnızca geliştirme içindir; canlı sunucunun dosyası `deploy/compose.yaml`.
