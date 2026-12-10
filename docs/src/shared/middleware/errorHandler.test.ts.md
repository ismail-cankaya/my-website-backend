# `src/shared/middleware/errorHandler.test.ts`

> **Özet:** `errorHandler`'ın testleri. Bilinen bir hatanın kendi koduyla, beklenmeyen bir hatanın ise ayrıntısı gizlenerek yanıtlandığını ve `async` route'lardaki hataların da yakalandığını kanıtlar.

## Ne işe yarar?
En önemli test "ayrıntı sızmaz" testidir: içinde `"db password leaked"` yazan bir hata fırlatılır ve yanıt metninde bu cümlenin **bulunmadığı** kontrol edilir.

## Nasıl çalışır? (adım adım)
1. `appThatThrows(error)` küçük bir Express uygulaması kurar: tek route verilen hatayı fırlatır, ardından `errorHandler` gelir.
2. Supertest bu uygulamaya port açmadan istek gönderir.
3. Durum kodu ve JSON gövdesi kontrol edilir.

## Kod üzerinden açıklama
```ts
expect(response.text).not.toContain("db password leaked");
```
`response.body` ayrıştırılmış JSON'dur; `response.text` ham metin. Ham metne bakmak, ayrıntının yanıtın **hiçbir yerinde** (başka bir alanda bile) olmadığını gösterir.

```ts
app.get("/boom", async () => {
  await Promise.resolve();
  throw new NotFoundError("Post not found");
});
```
Express 4'te bu hata yakalanmaz, istek asılı kalırdı. Express 5 reddedilen Promise'i `errorHandler`'a iletir. Bu test, controller'larda `try/catch` yazmama kuralımızın dayanağıdır.

Bir test de `details`'in yalnızca `ValidationError` gibi ayrıntı taşıyan hatalarda yanıta girdiğini, diğerlerinde anahtarın hiç olmadığını (`not.toHaveProperty`) kontrol eder.

## Kullanılan kavramlar
- **Supertest:** Express uygulamasına gerçek HTTP isteği gönderip yanıtı kontrol eden test aracı.
- **Test helper (yardımcı fonksiyon):** Tekrarlanan kurulumu (`appThatThrows`) tek yerde toplamak.

## Bağlantılı dosyalar
- `errorHandler.ts`: test edilen kod
