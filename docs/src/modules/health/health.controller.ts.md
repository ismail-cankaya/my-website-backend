# `src/modules/health/health.controller.ts`

> **Özet:** Health raporunu HTTP yanıtına çevirir: rapor `ok` ise `200`, değilse `503`. Gövde her zaman `{ "data": rapor }`.

## Ne işe yarar?
Controller, HTTP dünyası ile iş mantığı arasındaki çevirmendir. İsteği alır, servisi çağırır, sonucu HTTP durum koduna ve JSON'a çevirir. Karar vermez; kararı servis verir.

## Kod üzerinden açıklama
```ts
const status = report.status === "ok" ? 200 : 503;
response.status(status).json({ data: report });
```
`503 Service Unavailable`: "Şu an hizmet veremiyorum." Yük dengeleyiciler ve izleme araçları bu koda bakarak trafiği başka sunucuya yönlendirir ya da alarm verir. Gövdenin de gönderilmesi, insanların nedenini (`"database": "unreachable"`) görmesini sağlar.

Başarılı yanıtlar `{ "data": ... }` biçimindedir (`architecture.md`); hata yanıtları `{ "error": ... }`. Frontend hangisi olduğunu alan adından anlar.

`async` fonksiyonda `try/catch` yok: beklenmeyen bir hata olursa Express 5 onu `errorHandler`'a iletir.

## Kullanılan kavramlar
- **Thin controller (ince controller):** İş mantığı servisde; controller yalnızca HTTP'ye çevirir.
- **HTTP status codes:** `200 OK`, `503 Service Unavailable`.

## Bağlantılı dosyalar
- `health.service.ts`: raporu üretir
- `health.routes.ts`: bu fonksiyonu adrese bağlar
