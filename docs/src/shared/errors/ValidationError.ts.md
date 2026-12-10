# `src/shared/errors/ValidationError.ts`

> **Özet:** "Gönderilen veri kurallara uymuyor" hatası. `400` durumu ve `"VALIDATION_ERROR"` koduyla yanıtlanır; `details` hangi alanların neden hatalı olduğunu listeler.

## Ne işe yarar?
İstek parametreleri, sorgu ve gövde `validate` middleware'inde Zod ile doğrulanır; kurala uymayan istekte bu hata fırlatılır. Yanıt örneği:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request",
  "details": [{ "path": "locale", "message": "Invalid option: expected one of \"tr\"|\"en\"" }] } }
```

## Kod üzerinden açıklama
```ts
constructor(message: string, details?: ErrorDetail[]) {
  super({ code: "VALIDATION_ERROR", message, status: 400, details });
```
`400 Bad Request`: sorun istekte, sunucuda değil. Aynı istek değiştirilmeden tekrar gönderilirse yine reddedilir.

## Kullanılan kavramlar
- **Inheritance:** `AppError`'ın özel bir hâli.
- **HTTP 4xx / 5xx:** 4xx istemcinin hatası, 5xx sunucunun hatası.

## Bağlantılı dosyalar
- `AppError.ts`: üst sınıf ve `ErrorDetail` tipi
- `src/shared/middleware/validate.ts`: bu hatayı fırlatan yer
