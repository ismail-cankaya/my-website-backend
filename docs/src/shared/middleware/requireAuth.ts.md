# `src/shared/middleware/requireAuth.ts`

> **Özet:** Bir uca yalnızca geçerli oturum çereziyle girilmesine izin veren middleware. Geçerli oturum yoksa `401 UNAUTHENTICATED`; varsa admin `res.locals.user`'a konur.

## Ne işe yarar?
Korunacak her uca route'ta eklenir:

```ts
authRouter.get("/me", requireAuth, showMe);
```
Controller'ların her biri oturumu ayrıca kontrol etmez; kontrol bir kez, zincirin başında yapılır. Phase 5b'deki bütün yazma uçları bununla korunacak.

## Kod üzerinden açıklama
```ts
response.locals.user = await getSessionUser(readSessionToken(request));
next();
```
`getSessionUser` geçersiz oturumda hata fırlatır; Express 5 `async` middleware'den fırlayan hatayı `errorHandler`'a iletir, `next()` hiç çağrılmaz ve controller çalışmaz.

```ts
declare global { namespace Express { interface Locals { user?: PublicUser } } }
```
Express'in `res.locals` tipine `user` alanı eklenir (**declaration merging**). Böylece `response.locals.user` tipli okunur.

```ts
export function getAuthenticatedUser(response: Response): PublicUser
```
Controller'ın giriş yapmış admin'i okuma yolu. Alan isteğe bağlı (`user?`) olduğu için her controller'ın `if (!user)` yazması gerekirdi; bu fonksiyon kontrolü tek yerde yapar. Route'a `requireAuth` eklenmeyi unutulmuşsa yine 401 döner: unutmak hiçbir zaman "herkese açık" anlamına gelmez (**secure by default**).

## Kullanılan kavramlar
- **Middleware Pattern**, **authentication**, **declaration merging**, **secure by default (varsayılan olarak güvenli)**.

## Bağlantılı dosyalar
- `src/modules/auth/auth.service.ts` → `getSessionUser`
- `src/modules/auth/sessionCookie.ts` → `readSessionToken`
