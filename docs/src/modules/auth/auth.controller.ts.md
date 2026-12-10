# `src/modules/auth/auth.controller.ts`

> **Özet:** Giriş uçlarının HTTP tarafı: `signIn` (çerezi yazar), `signOut` (çerezi siler), `showMe` (giriş yapmış admin'i döner).

## Ne işe yarar?
| Fonksiyon | Uç | Yanıt |
|---|---|---|
| `signIn` | `POST /api/v1/auth/login` | 200 `{ "data": { "user": { id, email, name } } }` + `Set-Cookie: session=…` |
| `signOut` | `POST /api/v1/auth/logout` | 204, çerez silinir |
| `showMe` | `GET /api/v1/auth/me` | 200 `{ "data": { "user": … } }` |

## Kod üzerinden açıklama
```ts
setSessionCookie(response, token);
response.json({ data: { user } });
```
Belirteç yanıt gövdesine **konmaz**, yalnızca HttpOnly çereze yazılır. Gövdede olsaydı frontend onu JavaScript ile bir yerde saklamak zorunda kalırdı ve XSS ile çalınabilirdi.

```ts
export function signOut(_request: Request, response: Response): void {
  clearSessionCookie(response);
  response.status(204).end();
}
```
Giriş yapılmamışken çıkış istemek hata değildir; sonuç zaten "çıkılmış"tır. `204 No Content`: işlem başarılı, gövde yok.

```ts
response.json({ data: { user: getAuthenticatedUser(response) } });
```
`showMe` kullanıcıyı kendisi aramaz; route'taki `requireAuth` bulup `res.locals.user`'a koymuştur. Admin paneli açılırken "kim giriş yapmış?" sorusunu bu uç yanıtlar.

## Kullanılan kavramlar
- **Thin controller**, **HTTP 204 No Content**.

## Bağlantılı dosyalar
- `auth.routes.ts`, `auth.service.ts`, `sessionCookie.ts`
- `src/shared/middleware/requireAuth.ts`
