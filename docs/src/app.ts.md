# `src/app.ts`

> **Özet:** Express uygulamasını kurar: güvenlik başlıkları, CORS, JSON gövde okuma, istek log'u, API route'ları ve hata yönetimi. Port açmaz; o iş `server.ts`'indir.

## Ne işe yarar?
Bir isteğin API içinde izlediği yol burada, yukarıdan aşağı sırayla tanımlıdır. `createApp()` bir fonksiyon olduğu için testler uygulamayı port açmadan kurup Supertest ile çağırabilir.

## Nasıl çalışır? (adım adım)
Bir istek şu sırayla geçer:
1. `requestLogger`: isteğe bir kimlik verir ve yanıt bitince log'a yazar. **İlk sırada**, çünkü sonraki adımlar isteği erken bitirebilir (CORS ön kontrolü, bozuk JSON); logger onlardan sonra gelseydi bu istekler hiç log'a girmezdi.
2. `helmet()`: yanıta güvenlik başlıkları ekler (ör. `X-Content-Type-Options: nosniff`).
3. `cors(...)`: tarayıcıdan yalnızca frontend adresinin API'yi çağırmasına izin verir.
4. `express.json({ limit: "100kb" })`: JSON gövdeyi okur, `req.body`'ye koyar; 100 kb'tan büyüğünü reddeder.
5. `/api/v1` → `createApiRouter()`: modüllerin route'ları. Her `createApp()` kendi yönlendiricilerini üretir (bkz. `src/modules/router.ts`).
6. `notFoundHandler`: hiçbir route eşleşmediyse `404`.
7. `errorHandler`: yukarıdaki herhangi bir adımda oluşan hatayı JSON yanıta çevirir.

## Kod üzerinden açıklama
```ts
app.disable("x-powered-by");
```
Express her yanıta `X-Powered-By: Express` başlığı ekler. Saldırgana hangi yazılımın kullanıldığını söylemenin faydası yok.

```ts
app.use(cors({ origin: [new URL(env.FRONTEND_URL).origin] }));
```
**CORS:** Tarayıcı, `localhost:3000`'deki bir sayfanın `localhost:4000`'e istek atmasına varsayılan olarak izin vermez. Sunucu `Access-Control-Allow-Origin` başlığıyla izin verir.
- Liste (`[...]`) kullanılır, çünkü tek bir metin verilirse `cors` paketi bu başlığı **her** isteğe yazar. Liste verilince yalnızca listedeki adresten gelen isteğe yazar; `https://evil.example`'dan gelen isteğe başlık hiç eklenmez.
- `new URL(...).origin` adresi sadeleştirir: `.env`'de `http://localhost:3000/` (sonda `/` ile) yazılsa bile tarayıcının gönderdiği `http://localhost:3000` ile eşleşir.

```ts
app.use(express.json({ limit: "100kb" }));
```
Gövde sınırı, birinin dev bir istek göndererek sunucunun belleğini doldurmasını zorlaştırır. Bu phase'de gövde alan uç yok; Phase 5'teki admin uçları için şimdiden kuruludur.

## Kullanılan kavramlar
- **Middleware Pattern / Chain of Responsibility:** İstek sıralı fonksiyonlardan geçer.
- **Factory function:** `createApp()` her çağrıldığında yeni, ayarlanmış bir uygulama üretir.
- **CORS (Cross-Origin Resource Sharing):** Tarayıcının farklı adresler arası isteklere uyguladığı izin sistemi.
- **Defense in depth (katmanlı savunma):** helmet, CORS, gövde sınırı, gizlenen hata ayrıntısı; her biri ayrı bir önlem.

## Bağlantılı dosyalar
- `src/server.ts`: uygulamayı bir portta çalıştırır
- `src/modules/router.ts`: `/api/v1` altındaki route'lar
- `src/shared/middleware/`: log ve hata middleware'leri
- `src/app.test.ts`: testleri

## Dikkat
- Sıra önemli: `notFoundHandler` ve `errorHandler` her zaman en sonda kalmalı. Onlardan sonra eklenen route'a hiçbir istek ulaşmaz.
- CORS yalnızca **tarayıcıları** durdurur. `curl` gibi araçlar başlığa bakmaz; gerçek erişim kontrolü Phase 5'teki giriş (JWT) ile gelir.
