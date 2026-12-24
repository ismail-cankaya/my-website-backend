# `src/modules/router.ts`

> **Özet:** Bütün özellik modüllerinin route'larını toplayan ana yönlendiriciyi üreten fonksiyon. `app.ts` onu `/api/v1` adresi altında sunar.

## Ne işe yarar?
Her modül (`health`, `projects`…) kendi route dosyasını yazar ve buraya tek satırla eklenir. Örnek: `apiRouter.use("/projects", projectsRouter);`. `app.ts` modülleri tek tek tanımak zorunda kalmaz; yeni modül eklemek yalnızca bu dosyaya dokunur.

## Kod üzerinden açıklama
```ts
export function createApiRouter(): Router {
  const apiRouter = Router();
  apiRouter.use("/health", healthRouter);
  apiRouter.use("/projects", projectsRouter);
  return apiRouter;
}
```
`Router()`, Express'in küçük bir "alt uygulaması"dır: kendi route'ları ve middleware'leri olabilir. `app.use("/api/v1", createApiRouter())` ile bağlanınca içindeki `/health` route'u dışarıdan `/api/v1/health` olarak görünür.

Neden paylaşılan bir nesne değil de her çağrıda yeni yönlendirici üreten bir fonksiyon (**factory function**)? Bazı yönlendiricilerin içinde durum vardır: giriş ucunun hız sınırı sayacı gibi. Testler her dosyada yeni bir `createApp()` kurar; yönlendirici paylaşılsaydı bir testin başarısız giriş denemeleri başka bir testin sayacına eklenirdi.

```ts
apiRouter.use("/admin", createAdminRouter());
apiRouter.use(express.json({ limit: PUBLIC_BODY_LIMIT }));
```
**Origin kontrolü (Phase 6):** En başta `apiRouter.use(["/admin", "/auth"], createRequireSameOrigin(…))`. `/admin` ve `/auth` altındaki yazma istekleri (`POST`, `PUT`, `PATCH`, `DELETE`) yalnızca sitenin kendi adresinden (`FRONTEND_URL`) gelirse kabul edilir; aksi `403 FORBIDDEN_ORIGIN`. Oturuma bakılmadan ve gövde okunmadan önce çalışır. Herkese açık okuma uçları etkilenmez.

**Sıra önemli (Phase 5b):** Admin router'ı ilk sırada; kendi oturum kontrolünü ve 1 MB'lık gövde sınırını taşır. Ardından gelen `express.json` öteki bütün uçlara 100 KB sınırı koyar. Gövdesi zaten okunmuş bir isteği `express.json` ikinci kez okumaz; bu yüzden `/admin` altında eşleşmeyen bir istek aşağı düşse bile sorun çıkmaz.

## Dosyalar (Phase 7b)
`/media` yüklenen dosyaları herkese sunar.

## Phase 7c
`/contact` ucu eklendi.

## Phase 7e: profil
`/profile` ucu eklendi.

## Kullanılan kavramlar
- **Modular Monolith:** Tek uygulama, ama içi birbirinden ayrılmış özellik modüllerinden oluşur.
- **API versioning:** `/api/v1` öneki; ileride uyumsuz bir değişiklik `/api/v2` olarak, eskisini bozmadan eklenebilir.

## Bağlantılı dosyalar
- `src/app.ts`: bu yönlendiriciyi `/api/v1`'e bağlar
- `src/modules/health/health.routes.ts`: `/api/v1/health`
- `src/modules/projects/projects.routes.ts`: `/api/v1/projects`
- `src/modules/posts/posts.routes.ts`: `/api/v1/posts`
- `src/modules/auth/auth.routes.ts`: `/api/v1/auth` (`createAuthRouter()`, kendi hız sınırı sayacıyla)
- `src/modules/admin.router.ts`: `/api/v1/admin` (giriş ister, Phase 5b)
- `src/shared/middleware/requireSameOrigin.ts`: `/admin` ve `/auth` yazma isteklerinde Origin kontrolü (Phase 6)
