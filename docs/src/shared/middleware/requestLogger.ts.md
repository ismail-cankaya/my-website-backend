# `src/shared/middleware/requestLogger.ts`

> **Özet:** Gelen her istek için bir log satırı yazan middleware: yöntem, adres, durum kodu ve süre.

## Ne işe yarar?
"Dün akşam kaç tane 500 döndü?" ya da "bu istek neden yavaş?" sorularının cevabı bu satırlardadır. `pino-http` paketi, uygulamanın tek `logger`'ını kullanır; bu yüzden istek log'ları ve diğer log'lar aynı biçimdedir.

## Nasıl çalışır? (adım adım)
1. İstek gelince `createRequestId` rastgele bir kimlik (UUID) üretir, onu `X-Request-Id` yanıt başlığına yazar; `pino-http` başlangıç zamanını not eder.
2. İsteği bir sonraki middleware'e geçirir.
3. Yanıt bitince tek satır yazar: istek bilgileri, `statusCode`, `responseTime`.

## Kod üzerinden açıklama
```ts
function createRequestId(_request: IncomingMessage, response: ServerResponse): string {
  const requestId = randomUUID();
  response.setHeader("X-Request-Id", requestId);
  return requestId;
}
```
**İstek kimliği (request id):** Aynı kimlik hem log satırında (`req.id`) hem yanıt başlığında durur. Frontend'de bir istek hata verdiğinde tarayıcının ağ sekmesindeki `X-Request-Id` değeriyle log'da tam o satır bulunur. Kimlik bilerek istemciden alınmaz, sunucuda üretilir; dışarıdan gelen bir değer log'ları karıştırmak için kullanılabilirdi.

```ts
export function createRequestLogger(baseLogger: Logger) {
  return pinoHttp({ logger: baseLogger, genReqId: createRequestId });
}
export const requestLogger = createRequestLogger(logger);
```
`pinoHttp` bir middleware fonksiyonu üretir. Fabrika fonksiyonu sayesinde testler aynı middleware'i kendi logger'larıyla kurabilir (`requestLogger.test.ts`). `app.ts` onu zincirin **en başına** ekler: sonra gelen `cors` veya router'lardaki gövde okuyucu (`express.json()`) isteği erken bitirse bile (ör. bozuk JSON → `400`) istek log'a yazılır.

## Kullanılan kavramlar
- **Middleware Pattern / Chain of Responsibility:** İstek bir dizi fonksiyondan sırayla geçer; her biri bir iş yapıp sıradakine verir.
- **Observability (gözlemlenebilirlik):** Sistemin içini dışarıdan anlayabilmek için log, ölçüm ve iz toplamak.
- **Correlation ID:** Bir isteğe ait bütün kayıtları birbirine bağlayan tek kimlik.

## Bağlantılı dosyalar
- `src/shared/logger.ts`: kullanılan logger
- `src/app.ts`: middleware'in zincirdeki yeri
- `requestLogger.test.ts`: gizlemenin testi

## Dikkat
- Log'a istek ve yanıt başlıkları da yazılır. `Cookie`, `Authorization` ve `Set-Cookie` değerleri logger'ın `redact` ayarıyla gizlenir (`src/shared/logger.ts`); oturum çerezi log'a düşmez.
