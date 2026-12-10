# `src/server.ts`

> **Özet:** API'yi başlatan dosya. Uygulamayı `PORT`'ta dinlemeye açar; kapatma sinyali gelince yeni istek almayı bırakır, açık istekleri bitirir ve düzgünce kapanır.

## Ne işe yarar?
`npm run dev` ve `npm start` bu dosyayı çalıştırır. Uygulamanın kurulumu (`app.ts`) ile çalıştırılması (`server.ts`) ayrıdır; testler yalnızca kurulumu kullanır.

## Nasıl çalışır? (adım adım)
1. `createApp().listen(env.PORT)` sunucuyu açar ve "API listening" log'unu yazar.
2. İşletim sistemi `SIGINT` (terminalde Ctrl+C) veya `SIGTERM` (Docker, sunucu yöneticisi) gönderirse `shutDown` çalışır.
3. `server.close()` yeni bağlantı almayı durdurur, açık istekler bitince geri çağrısını çalıştırır.
4. `prisma.$disconnect()` veritabanı bağlantılarını kapatır ve `process.exit(0)` ile çıkılır.

## Kod üzerinden açıklama
```ts
process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
```
**Sinyal (signal):** İşletim sisteminin çalışan programa gönderdiği kısa mesaj. Bu satırlar olmasaydı Node.js sinyali alınca hemen kapanırdı; yarım kalan bir istek kullanıcıya hata olarak dönerdi.

## Kullanılan kavramlar
- **Graceful shutdown (zarif kapanış):** Kapanmadan önce yarım işleri bitirmek ve bağlantıları kapatmak.
- **Separation of concerns:** Uygulamayı kurmak (`app.ts`) ile çalıştırmak (`server.ts`) ayrı sorumluluklar.

## Bağlantılı dosyalar
- `src/app.ts`: kurulan uygulama
- `src/config/env.ts`: `PORT`
- `src/shared/logger.ts`: açılış ve kapanış log'ları
- `src/database/prisma.ts`: kapanışta bağlantıları kapatılan veritabanı istemcisi

## Dikkat
- Windows terminalinde Ctrl+C `SIGINT` gönderir; `SIGTERM` daha çok Linux sunucularda ve Docker'da görülür.
