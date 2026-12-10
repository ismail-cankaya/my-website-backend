# `src/app.test.ts`

> **Özet:** Bütün uygulamanın (`createApp`) davranış testleri: bilinmeyen adres, bozuk ve çok büyük gövde, CORS ve güvenlik başlıkları. Veritabanı gerekmez.

## Ne işe yarar?
Middleware'lerin her biri ayrı ayrı doğru olabilir ama yanlış sırada eklenirse uygulama yanlış davranır. Bu testler uygulamayı bir bütün olarak, dışarıdan gelen bir istek gibi dener.

## Nasıl çalışır? (adım adım)
| Test | İstek | Beklenen |
|---|---|---|
| Bilinmeyen adres | `GET /api/v1/nope` | `404`, JSON, `NOT_FOUND` |
| Bozuk JSON | gövde `{"a":` | `400 INVALID_JSON` |
| Büyük gövde | 101 kb | `413 PAYLOAD_TOO_LARGE` |
| Desteklenmeyen karakter kümesi | `charset=latin1` | `415 UNSUPPORTED_MEDIA_TYPE` (sunucu hatası değil) |
| Bilinmeyen sıkıştırma | `Content-Encoding: xyz` | `415 UNSUPPORTED_MEDIA_TYPE` |
| İstek kimliği | bozuk JSON | yanıtta `x-request-id` var (logger reddedilen isteği de gördü) |
| Frontend | `Origin: http://localhost:3000` | `access-control-allow-origin` aynı adres |
| Başka site | `Origin: https://evil.example` | başlık **yok** |
| Güvenlik | herhangi | `x-content-type-options: nosniff`, `x-powered-by` yok |

## Kod üzerinden açıklama
```ts
const body = JSON.stringify({ text: "a".repeat(101 * 1024) });
```
101 × 1024 karakter: 100 kb sınırının hemen üstü. Sınır değerin hemen üstünü denemek bir **boundary test** (sınır testi) örneğidir.

```ts
expect(response.headers["access-control-allow-origin"]).toBeUndefined();
```
Başka bir sitenin isteğine izin başlığı hiç yazılmamalı. Tarayıcı bu başlığı görmezse yanıtı sayfaya vermez.

## Kullanılan kavramlar
- **Black-box testing:** İçeriye bakmadan, yalnızca giriş ve çıkışa göre test etmek.
- **Boundary value testing:** Hataların sık çıktığı sınır değerlerini denemek.

## Bağlantılı dosyalar
- `src/app.ts`: test edilen uygulama
- `vitest.config.mts`: `FRONTEND_URL`'in testteki değeri (`http://localhost:3000`)
