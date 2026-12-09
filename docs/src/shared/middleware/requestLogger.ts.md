# `src/shared/middleware/requestLogger.ts`

> **Özet:** Gelen her istek için bir log satırı yazan middleware: yöntem, adres, durum kodu ve süre.

## Ne işe yarar?
"Dün akşam kaç tane 500 döndü?" ya da "bu istek neden yavaş?" sorularının cevabı bu satırlardadır. `pino-http` paketi, uygulamanın tek `logger`'ını kullanır; bu yüzden istek log'ları ve diğer log'lar aynı biçimdedir.

## Nasıl çalışır? (adım adım)
1. İstek gelince `pino-http` bir istek kimliği (`req.id`) verir ve başlangıç zamanını not eder.
2. İsteği bir sonraki middleware'e geçirir.
3. Yanıt bitince tek satır yazar: istek bilgileri, `statusCode`, `responseTime`.

## Kod üzerinden açıklama
```ts
export const requestLogger = pinoHttp({ logger });
```
`pinoHttp` bir middleware fonksiyonu üretir. `app.ts` onu `app.use(requestLogger)` ile zincire ekler.

## Kullanılan kavramlar
- **Middleware Pattern / Chain of Responsibility:** İstek bir dizi fonksiyondan sırayla geçer; her biri bir iş yapıp sıradakine verir.
- **Observability (gözlemlenebilirlik):** Sistemin içini dışarıdan anlayabilmek için log, ölçüm ve iz toplamak.

## Bağlantılı dosyalar
- `src/shared/logger.ts`: kullanılan logger
- `src/app.ts`: middleware'in zincirdeki yeri

## Dikkat
- Log'a istek başlıkları da yazılır. Phase 5'te giriş eklenince `Authorization` başlığı log'dan gizlenmelidir (`redact` ayarı).
