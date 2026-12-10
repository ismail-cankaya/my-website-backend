# `src/shared/errors/ValidationError.ts`

> **Özet:** "Gönderilen veri kurallara uymuyor" hatası. `400` durumu ve `"VALIDATION_ERROR"` koduyla yanıtlanır.

## Ne işe yarar?
Phase 5'te istek gövdesi ve sorgu parametreleri Zod ile doğrulanacak; kurala uymayan istekte bu hata fırlatılır. Bu phase'de henüz kullanan yok, sınıf hazır bekliyor (`architecture.md`'deki hata listesinin parçası).

## Kod üzerinden açıklama
```ts
super({ code: "VALIDATION_ERROR", message, status: 400 });
```
`400 Bad Request`: sorun istekte, sunucuda değil. Aynı istek değiştirilmeden tekrar gönderilirse yine reddedilir.

## Kullanılan kavramlar
- **Inheritance:** `AppError`'ın özel bir hâli.
- **HTTP 4xx / 5xx:** 4xx istemcinin hatası, 5xx sunucunun hatası.

## Bağlantılı dosyalar
- `AppError.ts`: üst sınıf
