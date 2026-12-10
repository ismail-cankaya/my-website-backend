# `src/modules/auth/auth.routes.ts`

> **Özet:** Giriş modülünün adresleri: `POST /login`, `POST /logout`, `GET /me`. Bir yönlendirici üreten fonksiyon (`createAuthRouter`).

## Ne işe yarar?
| Adres (dışarıdan) | Middleware sırası |
|---|---|
| `POST /api/v1/auth/login` | hız sınırı → `validate({ body })` → `signIn` |
| `POST /api/v1/auth/logout` | `signOut` |
| `GET /api/v1/auth/me` | `requireAuth` → `showMe` |

## Kod üzerinden açıklama
```ts
authRouter.post("/login", createLoginRateLimit(), validate({ body: loginBodySchema }), signIn);
```
Hız sınırı **doğrulamadan önce** gelir: bozuk gövdeli denemeler de (400) başarısız deneme sayılır. Aksi hâlde biri bozuk isteklerle sınırı hiç tetiklemeden sunucuyu meşgul edebilirdi.

```ts
export function createAuthRouter(): Router {
```
Neden sabit bir yönlendirici değil de fonksiyon? Hız sınırı bellekte bir sayaç tutar. Her `createApp()` (her test) kendi sayacıyla başlamalıdır; yoksa bir testin başarısız denemeleri başka bir testi 429 ile kırardı (bkz. `src/modules/router.ts`).

`/me` gibi korunan uçlara `requireAuth` eklenir. Phase 5b'deki bütün admin uçları da aynı middleware'le korunacak.

## Kullanılan kavramlar
- **Middleware Pattern**, **factory function**, **rate limiting**.

## Bağlantılı dosyalar
- `src/modules/router.ts`: `/auth` altına bağlar
- `requireAuth.ts` (aynı klasör), `src/shared/middleware/rateLimit.ts`, `validate.ts`
