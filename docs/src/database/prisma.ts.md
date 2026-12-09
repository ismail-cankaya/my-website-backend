# `src/database/prisma.ts`

> **Özet:** Uygulamanın tek veritabanı istemcisi. Bütün repository'ler ve seed aynı `prisma` nesnesini kullanır.

## Ne işe yarar?
Veritabanına her bağlanış zaman alır. İstemci bir **bağlantı havuzu** tutar: birkaç bağlantı açık kalır ve istekler arasında paylaşılır. Her istekte yeni bir istemci oluşturulsaydı veritabanı kısa sürede bağlantı sınırına ulaşırdı.

## Nasıl çalışır? (adım adım)
1. `PrismaPg` adapter'ı, `env.DATABASE_URL` adresiyle `pg` paketinin bağlantı havuzunu kurar. Bağlantı 5 saniyede kurulamazsa vazgeçer (`connectionTimeoutMillis`).
2. `PrismaClient` bu adapter'ı kullanır. Prisma 7'de istemci, veritabanıyla bir **driver adapter** üzerinden konuşur.
3. Dosya ilk içe aktarıldığında nesne bir kez oluşur; Node.js modülleri önbelleğe aldığı için her içe aktarma aynı nesneyi alır.

## Kod üzerinden açıklama
```ts
import { PrismaClient } from "../generated/prisma/client.js";
```
İstemci `node_modules`'tan değil, `prisma generate`'in ürettiği klasörden gelir. Tipler bizim şemamıza göre üretildiği için `prisma.project.create(...)` yazarken yanlış alan adı derlemede yakalanır.

```ts
connectionTimeoutMillis: 5_000,
```
Veritabanı iki şekilde "ulaşılamaz" olur. Sunucu açık ama PostgreSQL kapalıysa bağlantı anında reddedilir. Ağ koptuysa ya da adres yanlışsa ise hiçbir yanıt gelmez; `pg` varsayılan olarak sonsuza kadar bekler ve iş işletim sisteminin zaman aşımına (Windows'ta ~21 saniye, Linux'ta ~2 dakika) kalır. O süre boyunca health ucu da, ziyaretçinin isteği de asılı kalırdı. 5 saniye sınırıyla en geç 5 saniyede hata gelir ve health `503` döndürür. `5_000`'deki `_` yalnızca okunabilirlik içindir (`5000` ile aynı).

```ts
export const prisma = new PrismaClient({ adapter });
```
Bağlantı burada açılmaz; ilk sorguda açılır. Bu yüzden veritabanı kapalıyken de uygulama açılır, health ucu `503` döndürebilir.

## Kullanılan kavramlar
- **Singleton:** Bir sınıftan uygulama boyunca tek nesne.
- **Connection pool (bağlantı havuzu):** Açık bağlantıları yeniden kullanmak.
- **Driver adapter:** Prisma ile veritabanı sürücüsü (`pg`) arasındaki uyum katmanı.
- **Timeout (zaman aşımı):** Dış bir sisteme sonsuza kadar beklememek; yavaş bir bağımlılığın bütün uygulamayı kilitlemesini önler.
- **Repository Pattern:** Bu nesneyi yalnızca `*.repository.ts` dosyaları kullanır; servisler veritabanını bilmez (istisna: `prisma/seed.ts`).

## Bağlantılı dosyalar
- `src/config/env.ts`: `DATABASE_URL`
- `src/server.ts`: kapanışta `prisma.$disconnect()`
- `src/modules/health/health.repository.ts`: ilk kullanan repository

## Dikkat
- `src/generated/` repoya girmez. Yeni bir kopyada önce `npm run db:generate` (veya `db:migrate`) çalıştırılmalı; yoksa bu içe aktarma bulunamaz.
