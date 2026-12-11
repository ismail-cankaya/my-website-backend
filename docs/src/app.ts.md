# `src/app.ts`

> **Özet:** Express uygulamasını kurar: güvenlik başlıkları, CORS, JSON gövde okuma, istek log'u, API route'ları ve hata yönetimi. Port açmaz; o iş `server.ts`'indir.

## Ne işe yarar?
Bir isteğin API içinde izlediği yol burada, yukarıdan aşağı sırayla tanımlıdır. `createApp()` bir fonksiyon olduğu için testler uygulamayı port açmadan kurup Supertest ile çağırabilir.

## Nasıl çalışır? (adım adım)
Bir istek şu sırayla geçer:
1. `requestLogger`: isteğe bir kimlik verir ve yanıt bitince log'a yazar. **İlk sırada**, çünkü sonraki adımlar isteği erken bitirebilir (CORS ön kontrolü, bozuk JSON); logger onlardan sonra gelseydi bu istekler hiç log'a girmezdi.
2. `helmet()`: yanıta güvenlik başlıkları ekler (ör. `X-Content-Type-Options: nosniff`).
3. `cors(...)`: tarayıcıdan yalnızca frontend adresinin API'yi çağırmasına izin verir.
4. JSON gövde burada değil, router'larda okunur (Phase 5b): admin uçları 1 MB, öteki uçlar 100 KB kabul eder (bkz. `src/modules/router.ts`).
5. `cookieParser()`: `Cookie` başlığını okuyup `request.cookies`'e koyar (oturum çerezi). Express 5 çerez yazabilir ama gelen çerezi okumaz.
6. `/api/v1` → `createApiRouter()`: modüllerin route'ları. Her `createApp()` kendi yönlendiricilerini üretir (bkz. `src/modules/router.ts`).
7. `notFoundHandler`: hiçbir route eşleşmediyse `404`.
8. `errorHandler`: yukarıdaki herhangi bir adımda oluşan hatayı JSON yanıta çevirir.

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

**Gövde sınırı neden burada değil?** Phase 4–5a'da `app.use(express.json({ limit: "100kb" }))` buradaydı ve her isteğe uygulanıyordu. Phase 5b'de admin uçları daha büyük gövde (iki dilde uzun bir yazı) kabul etmeli. Bir isteğin gövdesi yalnızca bir kez okunur ve ilk okuyan sınırı belirler: genel sınır burada kalsaydı admin router'ına hiç ulaşmadan `413` dönerdi. Bu yüzden okuma router'lara taşındı. Gövde sınırı, birinin dev bir istek göndererek sunucunun belleğini doldurmasını zorlaştırır.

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

## `trust proxy` (Phase 6)
```ts
if (env.TRUST_PROXY > 0) app.set("trust proxy", env.TRUST_PROXY);
```
API bir vekil sunucunun (ör. canlıdaki Caddy/nginx) arkasındaysa, bütün istekler o sunucunun adresinden geliyormuş gibi görünür. Bu ayar Express'e kaç vekile güveneceğini söyler; o zaman `request.ip` `X-Forwarded-For`'daki gerçek ziyaretçi adresi olur. Giriş denemesi sınırı IP başına saydığı için bu önemli. Yerelde `0`: ayar hiç yapılmaz.
