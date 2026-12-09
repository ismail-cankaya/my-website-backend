# `src/shared/errors/NotFoundError.ts`

> **Özet:** "Aranan şey yok" hatası. Her zaman `404` durumu ve `"NOT_FOUND"` koduyla yanıtlanır.

## Ne işe yarar?
Bilinmeyen bir adres (`notFoundHandler`) ya da Phase 5'te bulunamayan bir proje veya yazı için kullanılır. Çağıran yalnızca mesajı verir: `throw new NotFoundError("Project not found")`.

## Kod üzerinden açıklama
```ts
super({ code: "NOT_FOUND", message, status: 404 });
```
Kod ve durum sınıfın içinde sabittir. Her yerde `404` ve `"NOT_FOUND"` yazmak yerine sınıfın adı yeterli; yazım hatası yapılamaz.

## Kullanılan kavramlar
- **Inheritance:** `AppError`'ın özel bir hâli.

## Bağlantılı dosyalar
- `AppError.ts`: üst sınıf
- `src/shared/middleware/notFoundHandler.ts`: bu hatayı fırlatır
