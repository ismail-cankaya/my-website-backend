# `src/modules/auth/sessionCookie.ts`

> **Özet:** Oturum çerezinin adı, ayarları ve onu yazan/silen/okuyan üç küçük fonksiyon.

## Ne işe yarar?
Belirteç tarayıcıda bir çerezde durur; tarayıcı onu her API isteğinde kendiliğinden geri gönderir. Çerezin ayarları güvenliğin büyük kısmıdır:

| Ayar | Değer | Ne sağlar |
|---|---|---|
| `httpOnly` | `true` | Sayfadaki JavaScript çerezi okuyamaz. Sayfaya kötü bir betik sızsa bile (**XSS**) oturumu çalamaz |
| `sameSite` | `"strict"` | Başka bir siteden başlatılan isteklerde çerez gönderilmez. Kötü bir site ziyaretçinin tarayıcısıyla admin işlemi yaptıramaz (**CSRF**) |
| `path` | `"/api/v1"` | Çerez yalnızca API adreslerine gider |
| `maxAge` | 8 saat | Belirtecin ömrüyle aynı |
| `secure` | canlıda `true` | Yalnızca HTTPS üzerinden gönderilir; yerelde HTTPS olmadığı için kapalı |

## Kod üzerinden açıklama
```ts
export function getSessionCookieOptions(isProduction: boolean): CookieOptions
```
Ayarlar ortamı parametre olarak alan saf bir fonksiyondan gelir; böylece "canlıda `secure`" kuralı test edilebilir (`sessionCookie.test.ts`). Uygulama `env.NODE_ENV === "production"` ile çağırır.

```ts
const { httpOnly, sameSite, path, secure } = getSessionCookieOptions(isProduction);
response.clearCookie(SESSION_COOKIE, { httpOnly, sameSite, path, secure });
```
Tarayıcı bir çerezi yalnızca **aynı** `path` ve bayraklarla silme isteği gelirse siler. Express, silme yanıtına geçmiş bir tarih yazar (`Expires=Thu, 01 Jan 1970`); `maxAge` bu yüzden verilmez.

```ts
const value: unknown = request.cookies?.[SESSION_COOKIE];
return typeof value === "string" ? value : undefined;
```
`request.cookies`'i `cookie-parser` doldurur (`app.ts`). Değer dışarıdan gelir; metin olduğu kontrol edilmeden kullanılmaz.

## Kullanılan kavramlar
- **HttpOnly / Secure / SameSite cookie**, **XSS**, **CSRF**.

## Bağlantılı dosyalar
- `auth.controller.ts`: girişte yazar, çıkışta siler
- `src/shared/middleware/requireAuth.ts`: okur
- `token.ts`: `SESSION_TTL_SECONDS`

## Dikkat
- Çerezler port ayırmaz: yerelde `localhost:3000` ve `localhost:4000` aynı çerez alanını paylaşır. `path` çerezin yalnızca API'ye gitmesini sağlar. Panelin API'ye nasıl bağlanacağı (CORS `credentials`) Phase 6'da kararlaştırılacak.
