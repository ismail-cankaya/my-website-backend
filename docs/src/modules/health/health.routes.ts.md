# `src/modules/health/health.routes.ts`

> **Özet:** Health modülünün adres tablosu: `GET /` isteği `showHealth` controller'ına gider. Dışarıdan bu adres `GET /api/v1/health` olarak görünür.

## Ne işe yarar?
Bir modülün hangi adreslere yanıt verdiği tek bakışta bu dosyada görünür. Phase 5'te `projects.routes.ts` gibi dosyalar aynı kalıbı izleyecek (doğrulama middleware'i de burada eklenecek).

## Kod üzerinden açıklama
```ts
export const healthRouter = Router();
healthRouter.get("/", showHealth);
```
Adres göreli yazılır (`/`). Modülün nereye bağlanacağına `src/modules/router.ts` karar verir: `createApiRouter()` içinde `apiRouter.use("/health", healthRouter)`. Böylece modül kendi tam adresini bilmez; taşınması kolaydır.

## Kullanılan kavramlar
- **Routing:** Gelen isteği yöntem (`GET`) ve adrese göre doğru fonksiyona yönlendirmek.
- **Layered architecture:** `routes → controller → service → repository` zincirinin ilk halkası.

## Bağlantılı dosyalar
- `health.controller.ts`: isteği karşılayan fonksiyon
- `src/modules/router.ts`: bu router'ı `/health` altına bağlar
