# `src/modules/projects/projects.controller.ts`

> **Özet:** Projeler uçlarının HTTP tarafı: doğrulanmış parametreleri okur, service'i çağırır, yanıtı `{ "data": … }` olarak yazar.

## Ne işe yarar?
Controller incedir: iş kuralı da veritabanı da bilmez. Bu sayede aynı service yarın başka bir yerden (ör. komut satırından) da çağrılabilir.

## Kod üzerinden açıklama
```ts
const query = getValidated(response, "query", listProjectsQuerySchema);
```
Sorgu `request.query`'den değil, `validate` middleware'inin denetleyip dönüştürdüğü değerden okunur: `featured` artık `"true"` metni değil, `true` boolean'ıdır. Tip de şemadan gelir.

```ts
response.json({ data: projects });
```
Başarılı yanıtların ortak biçimi: veri her zaman `data` alanında (`architecture.md`). Hata durumunda `try/catch` yazılmaz; Express 5 `async` fonksiyondan fırlayan hatayı `errorHandler`'a iletir.

İsimler: service'teki `listProjects`/`getProject` ile karışmasın diye controller fonksiyonları `showProjects`/`showProject` adını alır (`health` modülündeki `showHealth` gibi).

## Kullanılan kavramlar
- **Controller:** HTTP isteği ile iş kuralları arasındaki ince katman.
- **Thin controller:** Controller'da mantık olmaması kuralı.

## Bağlantılı dosyalar
- `projects.routes.ts`: bu fonksiyonları adreslere bağlar
- `projects.service.ts`: çağrılan iş kuralları
- `src/shared/middleware/validate.ts`: `getValidated`
