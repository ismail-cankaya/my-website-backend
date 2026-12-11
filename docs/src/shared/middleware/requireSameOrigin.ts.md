# `src/shared/middleware/requireSameOrigin.ts`

> **Özet:** CSRF'e karşı ikinci duvar. `/admin` ve `/auth` altındaki **yazma** isteklerini (`POST`, `PUT`, `PATCH`, `DELETE`) yalnızca `Origin` başlığı sitenin kendi adresiyse kabul eder; aksi `403 FORBIDDEN_ORIGIN`.

## Ne işe yarar?
Admin oturumu bir çerezde durur ve tarayıcı çerezi isteklere kendiliğinden ekler. **CSRF (Cross-Site Request Forgery)** saldırısında kötü niyetli bir site, admin'in tarayıcısına bizim API'mize istek attırmaya çalışır ("bu projeyi sil"). İlk duvar çerezin `SameSite=Strict` olması: tarayıcı başka siteden başlayan isteğe çerezi eklemez. Bu dosya ikinci duvardır: tarayıcılar her yazma isteğine, isteği başlatan sayfanın adresini `Origin` başlığıyla yazar ve sayfadaki kod bu başlığı değiştiremez. API başlığa bakar; sitenin adresi değilse isteği reddeder.

Phase 6'da panel API'ye sitenin kendi adresinden bağlandığı için (Next.js `rewrites`), panelden gelen her istekte `Origin` sitenin adresidir.

## Nasıl çalışır? (adım adım)
1. `GET`, `HEAD`, `OPTIONS` hiçbir şey değiştirmez: doğrudan geçer.
2. Öteki yöntemlerde `Origin` başlığı okunur.
3. Başlık `allowedOrigin` ile **birebir** aynıysa istek devam eder; değilse ya da hiç yoksa `ForbiddenError` ile `errorHandler`'a gider.

## Kod üzerinden açıklama
```ts
export function createRequireSameOrigin(allowedOrigin: string): RequestHandler {
```
Ara katman bir **fabrika fonksiyonu** ile üretilir: izin verilen adres parametre olarak gelir. Böylece birim testi `env`'e dokunmadan kendi adresini verir; `router.ts` ise `new URL(env.FRONTEND_URL).origin` verir (`origin` = şema + alan adı + port, yol yok: `http://localhost:3000`).

```ts
if (request.get("origin") !== allowedOrigin) {
```
Tam eşitlik: `http://localhost:3000.evil.com` "ile başlıyor" diye kabul edilmez, `http://localhost:30001` de. Başlığı olmayan yazma isteği de reddedilir: tarayıcılar bu yöntemlerde başlığı her zaman gönderir; göndermeyen bir istemci (ör. elle `curl`) başlığı kendisi eklemelidir.

## Kullanılan kavramlar
- **CSRF** ve **Origin kontrolü:** yukarıda.
- **Safe methods** (güvenli yöntemler): HTTP'de veri değiştirmeyen yöntemler (`GET`, `HEAD`, `OPTIONS`).
- **Factory function:** ayarı parametre alıp ara katman döndüren fonksiyon.
- **Defense in depth** (katmanlı savunma): `SameSite` çerez + Origin kontrolü; biri atlanırsa öteki durdurur.

## Bağlantılı dosyalar
- `src/modules/router.ts`: `/admin` ve `/auth` önüne bağlar
- `src/shared/errors/ForbiddenError.ts`
- `requireSameOrigin.test.ts`, `test/integration/sameOrigin.integration.test.ts`

## Dikkat / sık yapılan hatalar
- Panel yerelde `http://localhost:3000` ile açılmalı. `192.168.56.1:3000` gibi bir ağ adresinden açılırsa `Origin` farklı olur ve kaydetme/yayınlama `403` alır.
- `curl` ile denerken: `-H "Origin: http://localhost:3000"`.
