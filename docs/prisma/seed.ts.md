# `prisma/seed.ts`

> **Özet:** `npm run db:seed` komutunun çalıştırdığı dosya. Örnek içeriği yazar, sonucu log'a yazar ve veritabanı bağlantısını kapatır.

## Ne işe yarar?
Asıl işi `seed-data/seedDatabase.ts` yapar. Bu dosya yalnızca onu çalıştıran kısa bir **giriş noktası**dır. İkisinin ayrı olmasının nedeni: test dosyası `seedDatabase`'i içe aktardığında seed kendiliğinden çalışmamalı.

## Nasıl çalışır? (adım adım)
1. `npm run db:seed` → `prisma db seed` → `prisma.config.ts`'teki komut: `tsx prisma/seed.ts`.
2. `seedDatabase(prisma)` çağrılır.
3. Sonuç log'a yazılır: `{"projects":4,"posts":6,"msg":"Database seeded"}`.
4. `finally` bloğu, hata olsa da olmasa da bağlantıyı kapatır; yoksa açık bağlantı havuzu programın bitmesini engellerdi.

## Kod üzerinden açıklama
```ts
try {
  const summary = await seedDatabase(prisma);
  logger.info(summary, "Database seeded");
} finally {
  await prisma.$disconnect();
}
```
Dosyanın en üst seviyesinde `await` var (**top-level await**). ESM modüllerinde bir fonksiyonun içinde olmadan `await` yazılabilir. Hata olursa yakalanmaz: Node.js hatayı yazdırır ve sıfırdan farklı bir çıkış koduyla biter, `npm run db:seed` de başarısız görünür.

## Phase 8: canlı koruması
Seed, var olan bütün proje ve yazıları silip örnekleri yazar. `NODE_ENV=production` iken çalışmayı reddeder; gerçek içerik için `npm run content:import` kullanılır.

## Kullanılan kavramlar
- **Entry point (giriş noktası):** Bir programın çalışmaya başladığı dosya.
- **try/finally:** Hata olsa da olmasa da çalışması gereken temizlik kodu.
- **Top-level await:** ESM'de modülün en üstünde `await` kullanmak.

## Bağlantılı dosyalar
- `prisma/seed-data/seedDatabase.ts`: asıl seed işlemi
- `prisma.config.ts`: seed komutunun tanımı
