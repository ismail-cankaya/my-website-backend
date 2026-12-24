# `src/shared/middleware/rateLimit.ts`

> **Özet:** Giriş ucuna hız sınırı: bir IP adresinden 15 dakikada en fazla 5 başarısız deneme. Altıncısı `429 TOO_MANY_REQUESTS` alır.

## Ne işe yarar?
Hız sınırı olmasaydı biri bir şifre listesini saniyede yüzlerce kez deneyebilirdi (**brute force**). 15 dakikada 5 deneme ile milyonlarca olasılığı denemek yüzyıllar sürer.

## Nasıl çalışır? (adım adım)
1. `express-rate-limit` her IP adresi için bellekte bir sayaç tutar.
2. Yanıt 400 ve üstüyse (yanlış şifre, bozuk gövde) sayaç artar; başarılı girişler sayılmaz (`skipSuccessfulRequests`).
3. Sayaç 5'i geçince istek controller'a ulaşmadan durdurulur: kütüphane `Retry-After` başlığını (kaç saniye beklenmeli) koyar ve `handler`'ı çağırır.
4. `handler` bir `TooManyRequestsError` fırlatır; `errorHandler` onu diğer hatalarla aynı biçimde yanıtlar.
5. 15 dakika dolunca sayaç sıfırlanır.

## Kod üzerinden açıklama
```ts
handler: (_request, _response, next) => {
  next(new TooManyRequestsError("Too many login attempts, try again later"));
},
```
Kütüphanenin varsayılan yanıtı düz metindir. Kendi hatamızı fırlatarak yanıt biçimi bütün API'de aynı kalır: `{ "error": { "code": "TOO_MANY_REQUESTS", … } }`.

```ts
standardHeaders: "draft-8",
legacyHeaders: false,
```
Yanıta standart taslağındaki `RateLimit` / `RateLimit-Policy` başlıkları eklenir (kaç deneme kaldı); eski `X-RateLimit-*` başlıkları eklenmez.

## Phase 7c: iki sınır
Ortak ayarlar `createRateLimit` içindedir. `createLoginRateLimit` 5 başarısız girişi, `createContactRateLimit` 15 dakikada 10 iletişim mesajını geçirir. `xForwardedForHeader` uyarısı kapalıdır: site ziyaretçinin adresini vekil sunucuya güvenilmeyen yerel kurulumda da iletir, Express orada başlığı zaten yok sayar.

## Kullanılan kavramlar
- **Rate limiting**, **brute force**, **fixed window (sabit pencere):** Sayaç belli aralıklarla sıfırlanır.

## Bağlantılı dosyalar
- `src/modules/auth/auth.routes.ts`: kullanan
- `src/shared/errors/TooManyRequestsError.ts`

## Dikkat
- Sayaç bellektedir: sunucu yeniden başlayınca sıfırlanır, birden fazla sunucu arasında paylaşılmaz. Tek sunuculu bu site için yeterlidir.
- Canlıda API bir vekil sunucunun (proxy, ör. Nginx) arkasında çalışırsa bütün istekler vekilin IP'sinden geliyormuş gibi görünür ve tek bir kişi herkesi kilitleyebilir. Express'in `trust proxy` ayarı Phase 9'da yapılacak.
