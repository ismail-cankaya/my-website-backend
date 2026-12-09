# `src/modules/router.ts`

> **Özet:** Bütün özellik modüllerinin route'larının toplandığı ana yönlendirici. `app.ts` onu `/api/v1` adresi altında sunar.

## Ne işe yarar?
Her modül (`health`, Phase 5'te `projects`, `posts`…) kendi route dosyasını yazar ve buraya tek satırla eklenir. Örnek: `apiRouter.use("/health", healthRouter);`. `app.ts` modülleri tek tek tanımak zorunda kalmaz; yeni modül eklemek yalnızca bu dosyaya dokunur.

## Kod üzerinden açıklama
```ts
export const apiRouter = Router();
```
`Router()`, Express'in küçük bir "alt uygulaması"dır: kendi route'ları ve middleware'leri olabilir. `app.use("/api/v1", apiRouter)` ile bağlanınca içindeki `/health` route'u dışarıdan `/api/v1/health` olarak görünür.

## Kullanılan kavramlar
- **Modular Monolith:** Tek uygulama, ama içi birbirinden ayrılmış özellik modüllerinden oluşur.
- **API versioning:** `/api/v1` öneki; ileride uyumsuz bir değişiklik `/api/v2` olarak, eskisini bozmadan eklenebilir.

## Bağlantılı dosyalar
- `src/app.ts`: bu yönlendiriciyi `/api/v1`'e bağlar
- `src/modules/health/health.routes.ts`: ilk eklenen modül (`/api/v1/health`)
