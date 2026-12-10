# `src/shared/middleware/validate.test.ts`

> **Özet:** `validate` middleware'inin testleri: dönüştürülmüş değer controller'a ulaşıyor mu, hatalı alanların hepsi listeleniyor mu, gövde hiç yoksa ne oluyor.

## Ne işe yarar?
Bu middleware her uçta kullanılacak; bir hatası bütün API'yi etkiler. Testler küçük bir Express uygulaması kurar (`validate` + `errorHandler`) ve Supertest ile istek gönderir.

## Kod üzerinden açıklama
```ts
const response = await request(app).get("/items?page=2");
expect(seen).toEqual({ page: 2 });
```
Adresten gelen her şey metindir (`"2"`). `z.coerce.number()` onu sayıya çevirir; test, controller'ın gördüğü değerin **sayı** olduğunu kanıtlar (`toEqual` `"2"` ile `2`'yi ayırır).

```ts
await request(app).get("/search?locale=de&page=abc");
expect(response.body.error.details).toHaveLength(2);
```
İki alan birden hatalı; yanıt ikisini de listelemelidir. İlk hatada durmak, kullanıcıyı formu defalarca göndermeye zorlardı.

```ts
await request(app).post("/login"); // gövde yok
expect(response.body.error.details[0].path).toBe("");
```
Gövde hiç gönderilmezse hata tek bir alana değil, gövdenin tamamına aittir; yolu boş metindir.

## Kullanılan kavramlar
- **Supertest:** Express uygulamasına port açmadan gerçek HTTP isteği göndermek.
- **Test helper:** `appWith` tekrarlanan uygulama kurulumunu toplar.

## Bağlantılı dosyalar
- `validate.ts`: test edilen kod
- `errorHandler.ts`: hatayı yanıta çeviren middleware
