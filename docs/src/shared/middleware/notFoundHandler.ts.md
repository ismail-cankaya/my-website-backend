# `src/shared/middleware/notFoundHandler.ts`

> **Özet:** Hiçbir adrese uymayan istekler için çalışan middleware. Bir `NotFoundError` fırlatır; yanıtı `errorHandler` yazar.

## Ne işe yarar?
Express, eşleşmeyen bir istekte kendi HTML sayfasını ("Cannot GET /x") döndürür. API'miz her zaman JSON konuşmalı. Bu dosya o boşluğu doldurur: `GET /api/v1/nope` → `404 { "error": { "code": "NOT_FOUND", ... } }`.

## Nasıl çalışır? (adım adım)
1. `app.ts` bu fonksiyonu bütün route'lardan **sonra** ekler.
2. Bir istek buraya kadar geldiyse hiçbir route onu yanıtlamamıştır.
3. Fonksiyon `NotFoundError` fırlatır. Express 5 fırlatılan hatayı yakalar ve `errorHandler`'a verir.

## Kod üzerinden açıklama
```ts
export function notFoundHandler(request: Request): never {
  throw new NotFoundError(`No route for ${request.method} ${request.path}`);
}
```
Dönüş tipi `never`: fonksiyon hiçbir zaman normal biter, hep hata fırlatır. Yanıtı kendisi yazmaz; hata biçimi yalnızca `errorHandler`'da tanımlıdır.

## Kullanılan kavramlar
- **Middleware sırası:** Express middleware'leri eklendikleri sırayla çalıştırır; sona eklenen "geri kalan her şeyi" yakalar.
- **Centralized Error Handling:** Yanıtı yazan tek yer `errorHandler`.

## Bağlantılı dosyalar
- `src/shared/errors/NotFoundError.ts`: fırlatılan hata
- `src/shared/middleware/errorHandler.ts`: hatayı yanıta çevirir
