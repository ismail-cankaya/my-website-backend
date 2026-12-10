# `test/integration/health.integration.test.ts`

> **Özet:** `GET /api/v1/health` ucunu gerçek uygulamayla iki durumda dener: veritabanı çalışırken `200`, veritabanı sunucusu hiç yanıt vermezken (en geç 5 saniyede) `503`.

## Ne işe yarar?
Birim testi servisin mantığını sahte repository ile denedi. Bu testler dört katmanın (route → controller → service → repository) ve Prisma'nın PostgreSQL'e gerçekten bağlandığını **uçtan uca** kanıtlar.

## Nasıl çalışır? (adım adım)
1. **Veritabanı çalışıyor:** `createApp()` ile kurulan uygulamaya istek gönderilir; veritabanı `.env.test`'teki `my_website_test`'tir. Yanıt `200 { data: { status: "ok", database: "ok" } }`.
2. **Veritabanı sessiz:** Test, bağlantıyı kabul edip hiç yanıt vermeyen küçük bir TCP sunucusu açar (`net.createServer`). Ağı kopmuş bir veritabanı böyle görünür: "bağlantı reddedildi" bile gelmez.
3. `vi.stubEnv` ile `DATABASE_URL` bu sessiz sunucuyu gösterir, `vi.resetModules()` ile uygulama yeniden yüklenir; böylece yeni bir veritabanı istemcisi bu adresi okur.
4. Yanıt `503` ve `"database": "unreachable"` olmalı. Test 15 saniye bekler; zaman aşımı olmasaydı istek asılı kalır ve test düşerdi.
5. Sonda sessiz sunucunun bağlantıları kapatılır, ortam değişkeni eski hâline döner, Prisma bağlantı havuzu kapatılır.

## Kod üzerinden açıklama
```ts
silentServer = createServer((socket) => openSockets.add(socket));
await new Promise<void>((resolve) => silentServer.listen(0, "127.0.0.1", resolve));
```
Port `0`: işletim sistemi boş bir port seçer; başka bir programla çakışmaz. Bağlantılar bir `Set`'te tutulur, çünkü açık bağlantılar varken sunucu kapanmaz; test sonunda tek tek kapatılır.

```ts
vi.resetModules();
const { createApp: createAppWithSilentDatabase } = await import("../../src/app.js");
```
`src/database/prisma.ts` adresi dosya yüklenirken bir kez okur (Singleton). Yeni adresin geçerli olması için modüllerin yeniden yüklenmesi gerekir. Dosyanın başındaki normal `import` ilk testte gerçek veritabanını kullanmaya devam eder.

```ts
expect(response.body).toEqual({ data: { status: "ok", database: "ok" } });
```
`toEqual` gövdenin **tamamını** karşılaştırır: fazladan bir alan da testi düşürür. Yanıt sözleşmesi frontend ile paylaşıldığı için bu sıkılık bilinçlidir.

## Kullanılan kavramlar
- **End-to-end (uçtan uca) test:** Bir isteğin bütün katmanlardan geçişini denemek.
- **Fault injection (hata enjeksiyonu):** Bir hatayı (sessiz ağ) bilerek oluşturup sistemin tepkisini ölçmek.
- **Test double:** Gerçek veritabanının yerine geçen sessiz sunucu.

## Bağlantılı dosyalar
- `src/modules/health/`: test edilen modül
- `src/database/prisma.ts`: 5 saniyelik bağlantı zaman aşımı
- `vitest.integration.config.mts`: test ortamı

## Dikkat
- "Bağlantı reddedildi" durumu (PostgreSQL kapalı) elle denendi (`docker compose stop postgres`) ve birim testinde (`health.service.test.ts`) sabitlendi.
