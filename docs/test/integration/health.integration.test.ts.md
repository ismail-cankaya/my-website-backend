# `test/integration/health.integration.test.ts`

> **Özet:** `GET /api/v1/health` ucunu gerçek uygulama ve gerçek veritabanıyla dener: yanıt `200` ve `{ data: { status: "ok", database: "ok" } }` olmalı.

## Ne işe yarar?
Birim testi servisin mantığını sahte repository ile denedi. Bu test dört katmanın (route → controller → service → repository) ve Prisma'nın PostgreSQL'e gerçekten bağlandığını **uçtan uca** kanıtlar.

## Nasıl çalışır?
1. `createApp()` ile uygulama kurulur; Supertest port açmadan istek gönderir.
2. Veritabanı `.env.test`'teki `my_website_test`'tir.
3. Dosya bitince `prisma.$disconnect()` bağlantı havuzunu kapatır.

## Kod üzerinden açıklama
```ts
expect(response.body).toEqual({ data: { status: "ok", database: "ok" } });
```
`toEqual` gövdenin **tamamını** karşılaştırır: fazladan bir alan da testi düşürür. Yanıt sözleşmesi frontend ile paylaşıldığı için bu sıkılık bilinçlidir.

## Dikkat
- Veritabanı kapalıyken `503` dönmesi burada değil, elle doğrulandı (`docker compose stop postgres`) ve birim testinde (`health.service.test.ts`) sabitlendi. Testin ortasında Docker'ı durdurmak yavaş ve kırılgan olurdu.

## Kullanılan kavramlar
- **End-to-end (uçtan uca) test:** Bir isteğin bütün katmanlardan geçişini denemek.

## Bağlantılı dosyalar
- `src/modules/health/`: test edilen modül
- `vitest.integration.config.mts`: test ortamı
